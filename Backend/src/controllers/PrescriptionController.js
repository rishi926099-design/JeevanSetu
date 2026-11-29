
import mongoose from "mongoose";
import asyncHandler from "express-async-handler";

import { Prescription } from "../models/Prescription.js";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";
import { MedicalRecord } from "../models/MedicalRecord.js";

import ApiError from "../utils/ApiError.js";

// Get role-based prescription query scope
const getPrescriptionScope = (user) => {
  const { role, profileId, profileType } = user;

  if (role === "superAdmin") {
    return {};
  }

  if (!profileId) {
    throw new ApiError(403, "User profile not found");
  }

  if (role === "patient" && profileType === "Patient") {
    return { patient: profileId };
  }

  if (role === "doctor" && profileType === "Doctor") {
    return { doctor: profileId };
  }

  if (role === "hospitalAdmin" && profileType === "Hospital") {
    return { hospital: profileId };
  }

  throw new ApiError(403, "You are not authorized");
};

// Create prescription - Doctor only
export const createPrescription = asyncHandler(async (req, res) => {
  const {
    patient,
    hospital,
    medicalRecord,
    medicines,
    diagnosis,
    additionalInstructions,
    validTill,
  } = req.body;

  if (
    !patient ||
    !hospital ||
    !medicalRecord ||
    !Array.isArray(medicines) ||
    medicines.length === 0
  ) {
    throw new ApiError(400, "Required prescription details are missing");
  }

  if (
    !mongoose.isValidObjectId(patient) ||
    !mongoose.isValidObjectId(hospital) ||
    !mongoose.isValidObjectId(medicalRecord)
  ) {
    throw new ApiError(400, "Invalid patient, hospital or medical record ID");
  }

  if (req.user.role !== "doctor" || req.user.profileType !== "Doctor") {
    throw new ApiError(403, "Only doctors can create prescriptions");
  }

  const doctor = await Doctor.findById(req.user.profileId);

  if (
    !doctor ||
    doctor.verificationStatus !== "Verified" ||
    doctor.employmentStatus === "Inactive"
  ) {
    throw new ApiError(403, "Doctor is not verified or active");
  }

  const hospitalExists = await Hospital.findOne({
    _id: hospital,
    verificationStatus: "Verified",
    status: "Active",
  });

  if (!hospitalExists) {
    throw new ApiError(404, "Active verified hospital not found");
  }

  const doctorAssociated = await Hospital.exists({
    _id: hospital,
    doctors: doctor._id,
  });

  if (!doctorAssociated) {
    throw new ApiError(403, "Doctor is not associated with this hospital");
  }

  const record = await MedicalRecord.findOne({
    _id: medicalRecord,
    patient,
    doctor: doctor._id,
    hospital,
    status: "Active",
  });

  if (!record) {
    throw new ApiError(
      404,
      "Matching active medical record not found"
    );
  }

  const prescription = await Prescription.create({
    patient,
    doctor: doctor._id,
    hospital,
    medicalRecord,
    medicines,
    diagnosis,
    additionalInstructions,
    validTill,
  });

  res.status(201).json({
    success: true,
    message: "Prescription created successfully",
    data: prescription,
  });
});

// Get all role-scoped prescriptions
export const getAllPrescriptions = asyncHandler(async (req, res) => {
  const scope = getPrescriptionScope(req.user);

  const prescriptions = await Prescription.find(scope)
    .populate("patient")
    .populate("doctor")
    .populate("hospital")
    .populate("medicalRecord")
    .sort({ prescribedDate: -1 });

  res.status(200).json({
    success: true,
    count: prescriptions.length,
    data: prescriptions,
  });
});

// Get prescriptions by patient
export const getPrescriptionsByPatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  if (!mongoose.isValidObjectId(patientId)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const scope = getPrescriptionScope(req.user);

  if (
    req.user.role === "patient" &&
    String(req.user.profileId) !== patientId
  ) {
    throw new ApiError(403, "You can only access your own prescriptions");
  }

  const prescriptions = await Prescription.find({
    ...scope,
    patient: patientId,
  })
    .populate("patient")
    .populate("doctor")
    .populate("hospital")
    .populate("medicalRecord")
    .sort({ prescribedDate: -1 });

  res.status(200).json({
    success: true,
    count: prescriptions.length,
    data: prescriptions,
  });
});

// Get prescription by ID
export const getPrescriptionById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid prescription ID");
  }

  const scope = getPrescriptionScope(req.user);

  const prescription = await Prescription.findOne({
    _id: id,
    ...scope,
  })
    .populate("patient")
    .populate("doctor")
    .populate("hospital")
    .populate("medicalRecord");

  if (!prescription) {
    throw new ApiError(404, "Prescription not found");
  }

  res.status(200).json({
    success: true,
    data: prescription,
  });
});

// Update prescription - Original prescribing doctor only
export const updatePrescription = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid prescription ID");
  }

  if (req.user.role !== "doctor" || req.user.profileType !== "Doctor") {
    throw new ApiError(403, "Only doctors can update prescriptions");
  }

  const prescription = await Prescription.findOne({
    _id: id,
    doctor: req.user.profileId,
  });

  if (!prescription) {
    throw new ApiError(404, "Prescription not found");
  }

  if (prescription.status !== "Active") {
    throw new ApiError(400, "Only active prescriptions can be updated");
  }

  const allowedFields = [
    "medicines",
    "diagnosis",
    "additionalInstructions",
    "validTill",
  ];

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      prescription[field] = req.body[field];
    }
  }

  await prescription.save();

  res.status(200).json({
    success: true,
    message: "Prescription updated successfully",
    data: prescription,
  });
});

// Cancel prescription - Original prescribing doctor only
export const cancelPrescription = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    throw new ApiError(400, "Invalid prescription ID");
  }

  if (req.user.role !== "doctor" || req.user.profileType !== "Doctor") {
    throw new ApiError(403, "Only doctors can cancel prescriptions");
  }

  const prescription = await Prescription.findOne({
    _id: id,
    doctor: req.user.profileId,
  });

  if (!prescription) {
    throw new ApiError(404, "Prescription not found");
  }

  if (prescription.status !== "Active") {
    throw new ApiError(400, "Only active prescriptions can be cancelled");
  }

  prescription.status = "Cancelled";

  await prescription.save();

  res.status(200).json({
    success: true,
    message: "Prescription cancelled successfully",
    data: prescription,
  });
});
