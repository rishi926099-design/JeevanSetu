
import mongoose from "mongoose";

import { MedicalRecord } from "../models/MedicalRecord.js";
import { Prescription } from "../models/Prescription.js";
import { Referral } from "../models/Referral.js";
import { Consent } from "../models/Consent.js";

import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const isValidObjectId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const getResource = async (resourceType, resourceId) => {
  switch (resourceType) {
    case "MedicalRecord":
      return MedicalRecord.findById(resourceId);

    case "Prescription":
      return Prescription.findById(resourceId);

    case "Referral":
      return Referral.findById(resourceId);

    default:
      throw new ApiError(500, "Invalid resource type");
  }
};

const getDoctorConsentDetails = (resourceType, resource, doctorId) => {
  let hospitalId;
  let medicalRecordId;
  let allowedConsentTypes;

  switch (resourceType) {
    case "MedicalRecord":
      hospitalId = resource.hospital;
      medicalRecordId = resource._id;
      allowedConsentTypes = [
        "Medical Record Access",
        "Full Health Record",
      ];
      break;

    case "Prescription":
      hospitalId = resource.hospital;
      medicalRecordId = resource.medicalRecord;
      allowedConsentTypes = [
        "Prescription Access",
        "Full Health Record",
      ];
      break;

    case "Referral":
      if (
        resource.referredByDoctor?.toString() === doctorId.toString()
      ) {
        hospitalId = resource.referredFromHospital;
      } else if (
        resource.referredToDoctor?.toString() === doctorId.toString()
      ) {
        hospitalId = resource.referredToHospital;
      } else {
        throw new ApiError(
          403,
          "You are not associated with this referral"
        );
      }

      medicalRecordId = resource.medicalRecord;
      allowedConsentTypes = [
        "Referral",
        "Full Health Record",
      ];
      break;

    default:
      throw new ApiError(500, "Invalid resource type");
  }

  if (!isValidObjectId(hospitalId)) {
    throw new ApiError(
      403,
      "Valid hospital association is required"
    );
  }

  return {
    hospitalId,
    medicalRecordId,
    allowedConsentTypes,
  };
};

const checkResourceAccess = (resourceType) =>
  asyncHandler(async (req, res, next) => {
    const resourceId = req.params.id;

    if (!isValidObjectId(resourceId)) {
      throw new ApiError(400, "Invalid resource ID");
    }

    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const resource = await getResource(resourceType, resourceId);

    if (!resource) {
      throw new ApiError(404, `${resourceType} not found`);
    }

    const patientId = resource.patient;

    if (!isValidObjectId(patientId)) {
      throw new ApiError(
        400,
        "Valid patient information is missing"
      );
    }

    const role = req.user.role;
    const profileId = req.user.profileId;

    // Patient access: only own resources
    if (role === "patient") {
      if (
        !isValidObjectId(profileId) ||
        profileId.toString() !== patientId.toString()
      ) {
        throw new ApiError(
          403,
          "You can only access your own medical records"
        );
      }

      req.resource = resource;
      req.patientId = patientId;

      return next();
    }

    // SuperAdmin access
    if (role === "superAdmin") {
      req.resource = resource;
      req.patientId = patientId;

      return next();
    }

    // Hospital Admin access
    if (role === "hospitalAdmin") {
      if (
        req.user.profileType !== "Hospital" ||
        !isValidObjectId(profileId)
      ) {
        throw new ApiError(
          403,
          "Valid hospital administrator profile is required"
        );
      }

      const adminHospitalId = profileId.toString();

      if (resourceType === "Referral") {
        const isSourceHospital =
          resource.referredFromHospital?.toString() === adminHospitalId;

        const isDestinationHospital =
          resource.referredToHospital?.toString() === adminHospitalId;

        if (!isSourceHospital && !isDestinationHospital) {
          throw new ApiError(
            403,
            "You do not have access to this referral"
          );
        }
      } else {
        if (
          !resource.hospital ||
          resource.hospital.toString() !== adminHospitalId
        ) {
          throw new ApiError(
            403,
            "You do not have access to this hospital's resource"
          );
        }
      }

      req.resource = resource;
      req.patientId = patientId;

      return next();
    }

    // Doctor access: valid patient consent required
    if (role === "doctor") {
      if (!isValidObjectId(profileId)) {
        throw new ApiError(
          403,
          "Valid doctor profile is required"
        );
      }

      const {
        hospitalId,
        medicalRecordId,
        allowedConsentTypes,
      } = getDoctorConsentDetails(
        resourceType,
        resource,
        profileId
      );

      const now = new Date();

      const consent = await Consent.findOne({
        patient: patientId,
        grantedToDoctor: profileId,
        grantedToHospital: hospitalId,
        status: "Approved",
        consentType: {
          $in: allowedConsentTypes,
        },
        revokedAt: null,
        $and: [
          {
            $or: [
              { expiresAt: null },
              { expiresAt: { $gt: now } },
            ],
          },
          {
            $or: [
              { medicalRecord: null },
              { medicalRecord: medicalRecordId },
            ],
          },
        ],
      }).sort({
        grantedAt: -1,
      });

      if (!consent) {
        throw new ApiError(
          403,
          "Valid patient consent is required to access this resource"
        );
      }

      req.consent = consent;
      req.resource = resource;
      req.patientId = patientId;

      return next();
    }

    throw new ApiError(
      403,
      "You do not have permission to access this resource"
    );
  });

export default checkResourceAccess;
