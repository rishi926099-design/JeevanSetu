import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import { Referral } from "../models/Referral.js";
import { MedicalRecord } from "../models/MedicalRecord.js";

import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";

// --------------------------------------------------
// Helpers
// --------------------------------------------------

const isValidId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const populateReferral = (query) =>
  query
    .populate("medicalRecord", "diagnosis reportTitle visitDate")
    .populate("referredByDoctor", "Name specialization")
    .populate("referredToDoctor", "Name specialization")
    .populate("referredFromHospital", "hospitalName")
    .populate("referredToHospital", "hospitalName");

const getReferralScope = (user) => {
  if (!user) {
    throw new ApiError(401, "Authentication required");
  }

  switch (user.role) {
    case "superAdmin":
      return {};

    case "patient":
      return { patient: user.profileId };

    case "doctor":
      return {
        $or: [
          { referredByDoctor: user.profileId },
          { referredToDoctor: user.profileId },
        ],
      };

    case "hospitalAdmin":
      if (user.profileType !== "Hospital") {
        throw new ApiError(403, "Invalid hospital administrator profile");
      }

      return {
        $or: [
          { referredFromHospital: user.profileId },
          { referredToHospital: user.profileId },
        ],
      };

    default:
      throw new ApiError(403, "You cannot access referrals");
  }
};

// --------------------------------------------------
// CREATE REFERRAL
// Doctor only
// --------------------------------------------------

const createReferral = asyncHandler(async (req, res) => {
  const {
    patient,
    medicalRecord,
    referredFromHospital,
    referredToHospital,
    referredToDoctor,
    reason,
    diagnosis,
    specialityRequired,
    priority,
    notes,
    expectedVisitDate,
  } = req.body;

  if (
    !patient ||
    !medicalRecord ||
    !referredFromHospital ||
    !referredToHospital ||
    !reason?.trim()
  ) {
    throw new ApiError(
      400,
      "Patient, medical record, source hospital, destination hospital and reason are required"
    );
  }

  const ids = [
    patient,
    medicalRecord,
    referredFromHospital,
    referredToHospital,
  ];

  if (ids.some((id) => !isValidId(id))) {
    throw new ApiError(400, "Invalid referral ID information");
  }

  if (
    referredToDoctor &&
    !isValidId(referredToDoctor)
  ) {
    throw new ApiError(400, "Invalid destination doctor ID");
  }

  if (
    referredFromHospital.toString() ===
    referredToHospital.toString()
  ) {
    throw new ApiError(
      400,
      "Source and destination hospitals must be different"
    );
  }

  // Verify logged-in doctor
  const doctor = await Doctor.findOne({
    _id: req.user.profileId,
    accountStatus: "Active",
    isVerified: true,
    verificationStatus: "Verified",
  });

  if (!doctor) {
    throw new ApiError(
      403,
      "Doctor account must be active and verified"
    );
  }

  // Verify source hospital
  const sourceHospital = await Hospital.findOne({
    _id: referredFromHospital,
    status: "Active",
    isDeleted: false,
    "verification.isVerified": true,
    "verification.verificationStatus": "Verified",
  });

  if (!sourceHospital) {
    throw new ApiError(
      400,
      "Source hospital is not active or verified"
    );
  }

  // Verify doctor belongs to source hospital
  const doctorBelongsToHospital = doctor.hospitals.some(
    (association) =>
      association.hospital.toString() ===
      referredFromHospital.toString()
  );

  if (!doctorBelongsToHospital) {
    throw new ApiError(
      403,
      "You are not associated with the source hospital"
    );
  }

  // Verify destination hospital
  const destinationHospital = await Hospital.findOne({
    _id: referredToHospital,
    status: "Active",
    isDeleted: false,
    "verification.isVerified": true,
    "verification.verificationStatus": "Verified",
  });

  if (!destinationHospital) {
    throw new ApiError(
      400,
      "Destination hospital is not active or verified"
    );
  }

  // Verify medical record belongs to patient,
  // logged-in doctor and source hospital
  const record = await MedicalRecord.findOne({
    _id: medicalRecord,
    patient,
    doctor: doctor._id,
    hospital: sourceHospital._id,
    status: "Active",
  });

  if (!record) {
    throw new ApiError(
      403,
      "Medical record does not belong to this doctor, patient and source hospital"
    );
  }

  // Optional destination doctor verification
  if (referredToDoctor) {
    const destinationDoctor = await Doctor.findOne({
      _id: referredToDoctor,
      accountStatus: "Active",
      isVerified: true,
      verificationStatus: "Verified",
      "hospitals.hospital": destinationHospital._id,
    });

    if (!destinationDoctor) {
      throw new ApiError(
        400,
        "Destination doctor is not verified or associated with destination hospital"
      );
    }
  }

  const referral = await Referral.create({
    patient: record.patient,
    medicalRecord: record._id,

    referredByDoctor: doctor._id,
    referredToDoctor: referredToDoctor || undefined,

    referredFromHospital: sourceHospital._id,
    referredToHospital: destinationHospital._id,

    reason: reason.trim(),
    diagnosis,
    specialityRequired,
    priority: priority || "Medium",
    notes,

    // Status is controlled by backend
    referralStatus: "Pending",

    referralDate: new Date(),
    expectedVisitDate,
  });

  const result = await populateReferral(
    Referral.findById(referral._id)
  );

  return res.status(201).json(
    new ApiResponse(
      201,
      result,
      "Referral created successfully"
    )
  );
});

// --------------------------------------------------
// GET ALL AUTHORIZED REFERRALS
// --------------------------------------------------

const getAllReferrals = asyncHandler(async (req, res) => {
  const scope = getReferralScope(req.user);

  const referrals = await populateReferral(
    Referral.find(scope).sort({ referralDate: -1 })
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      referrals,
      "Authorized referrals fetched successfully"
    )
  );
});

// --------------------------------------------------
// GET SENT REFERRALS
// --------------------------------------------------

const getSentReferrals = asyncHandler(async (req, res) => {
  let filter;

  if (req.user.role === "doctor") {
    filter = {
      referredByDoctor: req.user.profileId,
    };
  } else if (req.user.role === "hospitalAdmin") {
    if (req.user.profileType !== "Hospital") {
      throw new ApiError(403, "Invalid hospital administrator profile");
    }

    filter = {
      referredFromHospital: req.user.profileId,
    };
  } else if (req.user.role === "superAdmin") {
    filter = {};
  } else {
    throw new ApiError(
      403,
      "You cannot access sent referrals"
    );
  }

  const referrals = await populateReferral(
    Referral.find(filter).sort({ referralDate: -1 })
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      referrals,
      "Sent referrals fetched successfully"
    )
  );
});

// --------------------------------------------------
// GET RECEIVED REFERRALS
// --------------------------------------------------

const getReceivedReferrals = asyncHandler(async (req, res) => {
  let filter;

  if (req.user.role === "hospitalAdmin") {
    if (req.user.profileType !== "Hospital") {
      throw new ApiError(403, "Invalid hospital administrator profile");
    }

    filter = {
      referredToHospital: req.user.profileId,
    };
  } else if (req.user.role === "superAdmin") {
    filter = {};
  } else {
    throw new ApiError(
      403,
      "Only receiving hospital administrators can access received referrals"
    );
  }

  const referrals = await populateReferral(
    Referral.find(filter).sort({ referralDate: -1 })
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      referrals,
      "Received referrals fetched successfully"
    )
  );
});

// --------------------------------------------------
// GET REFERRALS BY PATIENT
// --------------------------------------------------

const getReferralsByPatient = asyncHandler(async (req, res) => {
  const { patientId } = req.params;

  if (!isValidId(patientId)) {
    throw new ApiError(400, "Invalid patient ID");
  }

  const scope = getReferralScope(req.user);

  const referrals = await populateReferral(
    Referral.find({
      $and: [
        { patient: patientId },
        scope,
      ],
    }).sort({ referralDate: -1 })
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      referrals,
      "Patient referrals fetched successfully"
    )
  );
});

// --------------------------------------------------
// GET REFERRAL BY ID
// --------------------------------------------------

const getReferralById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid referral ID");
  }

  const scope = getReferralScope(req.user);

  const referral = await populateReferral(
    Referral.findOne({
      $and: [
        { _id: id },
        scope,
      ],
    })
  );

  if (!referral) {
    throw new ApiError(
      404,
      "Referral not found or you do not have access"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      referral,
      "Referral fetched successfully"
    )
  );
});

// --------------------------------------------------
// ACCEPT / REJECT REFERRAL
// Receiving Hospital Admin only
// --------------------------------------------------

const decideReferral = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { decision, rejectionReason } = req.body;

  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid referral ID");
  }

  if (req.user.role !== "hospitalAdmin") {
    throw new ApiError(
      403,
      "Only receiving hospital administrators can decide referrals"
    );
  }

  if (req.user.profileType !== "Hospital") {
    throw new ApiError(403, "Invalid hospital administrator profile");
  }

  if (!["Accepted", "Rejected"].includes(decision)) {
    throw new ApiError(
      400,
      "Decision must be Accepted or Rejected"
    );
  }

  if (
    decision === "Rejected" &&
    !rejectionReason?.trim()
  ) {
    throw new ApiError(
      400,
      "Rejection reason is required"
    );
  }

  const update = {
    referralStatus: decision,
    decisionBy: req.user._id,
    decisionAt: new Date(),
  };

  if (decision === "Rejected") {
    update.rejectionReason = rejectionReason.trim();
  }

  const referral = await Referral.findOneAndUpdate(
    {
      _id: id,
      referredToHospital: req.user.profileId,
      referralStatus: "Pending",
    },
    {
      $set: update,
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!referral) {
    throw new ApiError(
      404,
      "Pending referral not found for your hospital"
    );
  }

  const result = await populateReferral(
    Referral.findById(referral._id)
  );

  return res.status(200).json(
    new ApiResponse(
      200,
      result,
      `Referral ${decision.toLowerCase()} successfully`
    )
  );
});

// --------------------------------------------------
// COMPLETE ACCEPTED REFERRAL
// Receiving hospital admin or assigned doctor
// --------------------------------------------------

const completeReferral = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid referral ID");
  }

  const filter = {
    _id: id,
    referralStatus: "Accepted",
  };

  if (req.user.role === "hospitalAdmin") {
    if (req.user.profileType !== "Hospital") {
      throw new ApiError(403, "Invalid hospital administrator profile");
    }

    filter.referredToHospital = req.user.profileId;
  } else if (req.user.role === "doctor") {
    filter.referredToDoctor = req.user.profileId;
  } else {
    throw new ApiError(
      403,
      "You cannot complete this referral"
    );
  }

  const referral = await Referral.findOneAndUpdate(
    filter,
    {
      $set: {
        referralStatus: "Completed",
        completedDate: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!referral) {
    throw new ApiError(
      404,
      "Accepted referral not found or you do not have permission"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      referral,
      "Referral completed successfully"
    )
  );
});

// --------------------------------------------------
// CANCEL PENDING REFERRAL
// Referring Doctor only
// --------------------------------------------------

const cancelReferral = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    throw new ApiError(400, "Invalid referral ID");
  }

  const referral = await Referral.findOneAndUpdate(
    {
      _id: id,
      referredByDoctor: req.user.profileId,
      referralStatus: "Pending",
    },
    {
      $set: {
        referralStatus: "Cancelled",
        cancelledBy: req.user._id,
        cancelledAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!referral) {
    throw new ApiError(
      404,
      "Pending referral not found or you cannot cancel it"
    );
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      referral,
      "Referral cancelled successfully"
    )
  );
});

export {
  createReferral,
  getAllReferrals,
  getSentReferrals,
  getReceivedReferrals,
  getReferralById,
  getReferralsByPatient,
  decideReferral,
  completeReferral,
  cancelReferral,
};