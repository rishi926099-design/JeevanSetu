
import mongoose from "mongoose";

import { Consent } from "../models/Consent.js";
import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";

const checkConsent = asyncHandler(async (req, res, next) => {
  const patientId =
    req.params.patientId ||
    req.body.patient ||
    req.query.patientId;

  const hospitalId =
    req.body.hospital ||
    req.params.hospitalId ||
    req.query.hospitalId;

  if (!patientId || !mongoose.Types.ObjectId.isValid(patientId)) {
    throw new ApiError(400, "Valid patient ID is required");
  }

  if (!hospitalId || !mongoose.Types.ObjectId.isValid(hospitalId)) {
    throw new ApiError(400, "Valid hospital ID is required");
  }

  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const role = req.user.role;
  const profileId = req.user.profileId;

  // Patient can access their own records.
  if (role === "patient") {
    if (
      !profileId ||
      profileId.toString() !== patientId.toString()
    ) {
      throw new ApiError(
        403,
        "You can only access your own records"
      );
    }

    req.consent = {
      bypass: true,
      reason: "Patient accessing own records",
    };

    return next();
  }

  // SuperAdmin bypass must be audited by the calling operation.
  if (role === "superAdmin") {
    req.consent = {
      bypass: true,
      reason: "SuperAdmin administrative access",
    };

    return next();
  }

  if (!profileId || !mongoose.Types.ObjectId.isValid(profileId)) {
    throw new ApiError(403, "Valid user profile is required");
  }

  const now = new Date();

  const consentQuery = {
    patient: patientId,
    grantedToHospital: hospitalId,
    status: "Approved",
    revokedAt: null,
    consentType: {
      $in: [
        "Medical Record Access",
        "Full Health Record",
      ],
    },
    accessLevel: "Full Access",
    $or: [
      { expiresAt: null },
      { expiresAt: { $gt: now } },
    ],
    medicalRecord: null,
  };

  // Doctor requires consent granted specifically to them.
  if (role === "doctor") {
    consentQuery.grantedToDoctor = profileId;
  }

  // Hospital Admin requires hospital-level consent
  // and must belong to the target hospital.
  else if (role === "hospitalAdmin") {
    if (
      req.user.profileType !== "Hospital" ||
      profileId.toString() !== hospitalId.toString()
    ) {
      throw new ApiError(
        403,
        "You do not administer this hospital"
      );
    }

    // Hospital-level consent:
    // Do not require a specific doctor.
    consentQuery.grantedToDoctor = null;
  } else {
    throw new ApiError(
      403,
      "You do not have permission to access this patient's records"
    );
  }

  const consent = await Consent.findOne(consentQuery).sort({
    grantedAt: -1,
  });

  if (!consent) {
    throw new ApiError(
      403,
      "Valid full-access patient consent is required"
    );
  }

  req.consent = consent;

  return next();
});

export default checkConsent;
