
import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import { Consent } from "../models/Consent.js";

const isValidId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const populateConsent = (query) =>
  query
    .populate("patient", "Name email")
    .populate("grantedToHospital", "hospitalName")
    .populate("grantedToDoctor", "Name specialization")
    .populate("medicalRecord", "diagnosis reportTitle visitDate");

// Only the patient who owns the consent can modify it.
const getPatientConsent = async (id, profileId) => {
  if (!isValidId(id) || !isValidId(profileId)) {
    throw new ApiError(400, "Invalid consent or patient ID");
  }

  const consent = await Consent.findOne({
    _id: id,
    patient: profileId,
  });

  if (!consent) {
    throw new ApiError(404, "Consent not found");
  }

  return consent;
};

// Role-based consent visibility.
const getConsentScope = (user) => {
  if (!user) {
    throw new ApiError(401, "Authentication required");
  }

  if (user.role === "superAdmin") {
    return {};
  }

  if (!isValidId(user.profileId)) {
    throw new ApiError(403, "Valid user profile is required");
  }

  if (user.role === "patient") {
    return { patient: user.profileId };
  }

  if (user.role === "doctor") {
    return { grantedToDoctor: user.profileId };
  }

  if (user.role === "hospitalAdmin") {
    if (user.profileType !== "Hospital") {
      throw new ApiError(403, "Invalid hospital administrator profile");
    }

    return { grantedToHospital: user.profileId };
  }

  throw new ApiError(403, "Access denied");
};

// CREATE CONSENT - Patient only
const createConsent = asyncHandler(async (req, res) => {
  if (req.user.role !== "patient" || !isValidId(req.user.profileId)) {
    throw new ApiError(
      403,
      "Only patients can create consent requests"
    );
  }

  const {
    grantedToHospital,
    grantedToDoctor,
    medicalRecord,
    consentType,
    purpose,
    accessLevel,
    expiresAt,
  } = req.body;

  if (
    !isValidId(grantedToHospital) ||
    !consentType ||
    !purpose?.trim?.()
  ) {
    throw new ApiError(
      400,
      "Valid hospital, consent type and purpose are required"
    );
  }

  if (
    grantedToDoctor !== undefined &&
    grantedToDoctor !== null &&
    !isValidId(grantedToDoctor)
  ) {
    throw new ApiError(400, "Invalid doctor ID");
  }

  if (
    medicalRecord !== undefined &&
    medicalRecord !== null &&
    !isValidId(medicalRecord)
  ) {
    throw new ApiError(400, "Invalid medical record ID");
  }

  if (
    expiresAt &&
    (
      Number.isNaN(Date.parse(expiresAt)) ||
      new Date(expiresAt) <= new Date()
    )
  ) {
    throw new ApiError(400, "Invalid consent expiry date");
  }

  const consent = await Consent.create({
    patient: req.user.profileId,
    grantedToHospital,
    grantedToDoctor: grantedToDoctor || null,
    medicalRecord: medicalRecord || null,
    consentType,
    purpose: purpose.trim(),
    accessLevel: accessLevel || "Read",
    expiresAt: expiresAt || null,
    status: "Pending",
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      consent,
      "Consent request created successfully"
    )
  );
});

// GET ALL CONSENTS - Role scoped
const getAllConsents = asyncHandler(async (req, res) => {
  const scope = getConsentScope(req.user);

  const consents = await populateConsent(
    Consent.find(scope)
  ).sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      consents,
      "Consents fetched successfully"
    )
  );
});

// GET CONSENT BY ID - Role scoped
const getConsentById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid consent ID");
  }

  const scope = getConsentScope(req.user);

  const consent = await populateConsent(
    Consent.findOne({
      _id: id,
      ...scope,
    })
  );

  if (!consent) {
    throw new ApiError(404, "Consent not found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      consent,
      "Consent fetched successfully"
    )
  );
});

// GET CONSENTS BY PATIENT - Role scoped
const getConsentsByPatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  if (!isValidId(patientId)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const scope = getConsentScope(req.user);

  const consents = await populateConsent(
    Consent.find({
      patient: patientId,
      ...scope,
    })
  ).sort({ createdAt: -1 });

  return res.status(200).json(
    new ApiResponse(
      200,
      consents,
      "Patient consents fetched successfully"
    )
  );
});

// APPROVE CONSENT - Patient only
const approveConsent = asyncHandler(async (req, res) => {
  if (req.user.role !== "patient") {
    throw new ApiError(
      403,
      "Only the patient can approve consent"
    );
  }

  const consent = await getPatientConsent(
    req.params.id,
    req.user.profileId
  );

  if (consent.status !== "Pending") {
    throw new ApiError(
      400,
      "Only pending consent requests can be approved"
    );
  }

  if (
    consent.expiresAt &&
    consent.expiresAt <= new Date()
  ) {
    consent.status = "Expired";
    await consent.save();

    throw new ApiError(400, "Consent request has expired");
  }

  consent.status = "Approved";
  consent.grantedAt = new Date();

  await consent.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      consent,
      "Consent approved successfully"
    )
  );
});

// UPDATE CONSENT - Patient only, pending requests only
const updateConsent = asyncHandler(async (req, res) => {
  if (req.user.role !== "patient") {
    throw new ApiError(
      403,
      "Only the patient can update their consent request"
    );
  }

  const consent = await getPatientConsent(
    req.params.id,
    req.user.profileId
  );

  if (consent.status !== "Pending") {
    throw new ApiError(
      400,
      "Only pending consent requests can be updated"
    );
  }

  const allowedFields = [
    "purpose",
    "accessLevel",
    "expiresAt",
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      consent[field] = req.body[field];
    }
  }

  if (
    !consent.purpose?.trim() ||
    (
      consent.expiresAt &&
      consent.expiresAt <= new Date()
    )
  ) {
    throw new ApiError(
      400,
      "Valid purpose and future expiry date are required"
    );
  }

  await consent.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      consent,
      "Consent updated successfully"
    )
  );
});

// REVOKE CONSENT - Patient only
const revokeConsent = asyncHandler(async (req, res) => {
  if (req.user.role !== "patient") {
    throw new ApiError(
      403,
      "Only the patient can revoke their consent"
    );
  }

  const consent = await getPatientConsent(
    req.params.id,
    req.user.profileId
  );

  if (!["Approved", "Pending"].includes(consent.status)) {
    throw new ApiError(
      400,
      "This consent cannot be revoked"
    );
  }

  consent.status = "Revoked";
  consent.revokedAt = new Date();
  consent.revokedReason =
    req.body.revokedReason?.trim() ||
    "Consent revoked by patient";

  await consent.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      consent,
      "Consent revoked successfully"
    )
  );
});

export {
  createConsent,
  getAllConsents,
  getConsentById,
  getConsentsByPatient,
  approveConsent,
  updateConsent,
  revokeConsent,
};
