
import mongoose from "mongoose";

import { MedicalRecord } from "../models/MedicalRecord.js";
import { Consent } from "../models/Consent.js";
import Doctor from "../models/Doctor.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const isValidId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const populateMedicalRecord = (query) =>
  query
    .populate("doctor", "Name specialization")
    .populate("hospital", "hospitalName");

// CREATE MEDICAL RECORD
const createMedicalRecord = asyncHandler(async (req, res) => {
  const {
    patient,
    hospital,
    diagnosis,
    symptoms,
    vitalSigns,
    reportType,
    reportTitle,
    reportFile,
    notes,
    visitDate,
    followUpDate,
  } = req.body;

  if (
    !isValidId(patient) ||
    !isValidId(hospital) ||
    !diagnosis?.trim?.() ||
    !reportTitle?.trim?.()
  ) {
    throw new ApiError(
      400,
      "Valid patient, hospital, diagnosis and report title are required"
    );
  }

  if (req.user.role !== "doctor" || !isValidId(req.user.profileId)) {
    throw new ApiError(403, "Only doctors can create medical records");
  }

  // Doctor ID is taken from the authenticated user, never from req.body.
  const doctor = await Doctor.findOne({
    _id: req.user.profileId,
    accountStatus: "Active",
    isVerified: true,
    verificationStatus: "Verified",
    hospitals: {
      $elemMatch: {
        hospital,
      },
    },
  });

  if (!doctor) {
    throw new ApiError(
      403,
      "Verified doctor with an active hospital association is required"
    );
  }

  const medicalRecord = await MedicalRecord.create({
    patient,
    doctor: doctor._id,
    hospital,
    diagnosis: diagnosis.trim(),
    symptoms,
    vitalSigns,
    reportType,
    reportTitle: reportTitle.trim(),
    reportFile,
    notes,
    visitDate,
    followUpDate,
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      medicalRecord,
      "Medical record created successfully"
    )
  );
});

// GET ALL MEDICAL RECORDS
const getAllMedicalRecords = asyncHandler(async (req, res) => {
  const role = req.user.role;
  const profileId = req.user.profileId;

  const filter = {};

  // Patients can only see their own records.
  if (role === "patient") {
    if (!isValidId(profileId)) {
      throw new ApiError(403, "Valid patient profile is required");
    }

    filter.patient = profileId;
    filter.status = "Active";
  }

  // Doctors can only see records covered by their approved consent.
  else if (role === "doctor") {
    if (!isValidId(profileId)) {
      throw new ApiError(403, "Valid doctor profile is required");
    }

    const now = new Date();

    const consents = await Consent.find({
      grantedToDoctor: profileId,
      status: "Approved",
      consentType: {
        $in: [
          "Medical Record Access",
          "Full Health Record",
        ],
      },
      revokedAt: null,
      $or: [
        { expiresAt: null },
        { expiresAt: { $gt: now } },
      ],
    }).select("patient grantedToHospital medicalRecord");

    const consentConditions = consents
      .filter(
        (consent) =>
          isValidId(consent.patient) &&
          isValidId(consent.grantedToHospital)
      )
      .map((consent) => {
        const condition = {
          patient: consent.patient,
          hospital: consent.grantedToHospital,
          status: "Active",
        };

        // Restrict access to one record when consent is record-specific.
        if (consent.medicalRecord) {
          condition._id = consent.medicalRecord;
        }

        return condition;
      });

    if (consentConditions.length === 0) {
      return res.status(200).json(
        new ApiResponse(
          200,
          [],
          "No medical records available under your current consent"
        )
      );
    }

    filter.$or = consentConditions;
  }

  // Hospital Admin can only see records belonging to their hospital.
  else if (role === "hospitalAdmin") {
    if (
      req.user.profileType !== "Hospital" ||
      !isValidId(profileId)
    ) {
      throw new ApiError(
        403,
        "Valid hospital administrator profile is required"
      );
    }

    filter.hospital = profileId;
    filter.status = "Active";
  }

  // SuperAdmin can apply filters for administrative review.
  else if (role === "superAdmin") {
    const { patient, doctor, hospital, reportType, status } = req.query;

    if (patient) {
      if (!isValidId(patient)) {
        throw new ApiError(400, "Invalid patient ID");
      }
      filter.patient = patient;
    }

    if (doctor) {
      if (!isValidId(doctor)) {
        throw new ApiError(400, "Invalid doctor ID");
      }
      filter.doctor = doctor;
    }

    if (hospital) {
      if (!isValidId(hospital)) {
        throw new ApiError(400, "Invalid hospital ID");
      }
      filter.hospital = hospital;
    }

    if (reportType) {
      filter.reportType = reportType;
    }

    if (status) {
      if (!["Active", "Archived"].includes(status)) {
        throw new ApiError(400, "Invalid medical record status");
      }
      filter.status = status;
    }
  } else {
    throw new ApiError(403, "Access denied");
  }

  const medicalRecords = await populateMedicalRecord(
    MedicalRecord.find(filter)
  ).sort({ visitDate: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      medicalRecords,
      "Medical records fetched successfully"
    )
  );
});

// GET MEDICAL RECORD BY ID
const getMedicalRecordById = asyncHandler(async (req, res) => {
  // Resource authorization middleware has already checked access.
  const medicalRecord = await populateMedicalRecord(
    MedicalRecord.findById(req.resource._id)
  );

  if (!medicalRecord) {
    throw new ApiError(404, "Medical record not found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      medicalRecord,
      "Medical record fetched successfully"
    )
  );
});

// UPDATE MEDICAL RECORD
const updateMedicalRecord = asyncHandler(async (req, res) => {
  const medicalRecord = req.resource;

  if (!medicalRecord) {
    throw new ApiError(500, "Resource authorization is missing");
  }

  // Only the record's original doctor or SuperAdmin may update it.
  if (
    req.user.role === "doctor" &&
    medicalRecord.doctor.toString() !== req.user.profileId.toString()
  ) {
    throw new ApiError(
      403,
      "You can only update medical records created by you"
    );
  }

  if (!["doctor", "superAdmin"].includes(req.user.role)) {
    throw new ApiError(403, "You cannot update this medical record");
  }

  const allowedFields = [
    "diagnosis",
    "symptoms",
    "vitalSigns",
    "reportType",
    "reportTitle",
    "reportFile",
    "notes",
    "visitDate",
    "followUpDate",
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      medicalRecord[field] = req.body[field];
    }
  }

  await medicalRecord.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      medicalRecord,
      "Medical record updated successfully"
    )
  );
});

// ARCHIVE MEDICAL RECORD (SOFT DELETE)
const deleteMedicalRecord = asyncHandler(async (req, res) => {
  const medicalRecord = req.resource;

  if (!medicalRecord) {
    throw new ApiError(500, "Resource authorization is missing");
  }

  // Archiving is restricted to SuperAdmin in this implementation.
  if (req.user.role !== "superAdmin") {
    throw new ApiError(
      403,
      "Only SuperAdmin can archive medical records"
    );
  }

  if (medicalRecord.status === "Archived") {
    throw new ApiError(400, "Medical record is already archived");
  }

  medicalRecord.status = "Archived";
  await medicalRecord.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      null,
      "Medical record archived successfully"
    )
  );
});

export {
  createMedicalRecord,
  getAllMedicalRecords,
  getMedicalRecordById,
  updateMedicalRecord,
  deleteMedicalRecord,
};
