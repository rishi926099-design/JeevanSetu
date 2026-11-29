
import mongoose from "mongoose";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

import Appointment from "../models/Appointment.js";
import Doctor from "../models/Doctor.js";
import Hospital from "../models/Hospital.js";

const isValidId = (id) =>
  Boolean(id) && mongoose.Types.ObjectId.isValid(String(id));

const populateAppointment = (query) =>
  query
    .populate("patient")
    .populate("doctor")
    .populate("hospital")
    .populate("department")
    .populate("specialization");

const getAppointmentScope = (user) => {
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
    return { doctor: user.profileId };
  }

  if (user.role === "hospitalAdmin") {
    if (user.profileType !== "Hospital") {
      throw new ApiError(403, "Invalid hospital administrator profile");
    }

    return { hospital: user.profileId };
  }

  throw new ApiError(403, "Access denied");
};

const validateAppointmentTime = (startTime, endTime) => {
  const timePattern = /^([01]\d|2[0-3]):([0-5]\d)$/;

  if (
    !timePattern.test(startTime || "") ||
    !timePattern.test(endTime || "")
  ) {
    throw new ApiError(
      400,
      "Time must be in HH:mm format"
    );
  }

  if (startTime >= endTime) {
    throw new ApiError(
      400,
      "End time must be later than start time"
    );
  }
};

const getAppointmentDateRange = (dateValue) => {
  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    throw new ApiError(400, "Invalid appointment date");
  }

  const start = new Date(date);
  start.setUTCHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setUTCDate(end.getUTCDate() + 1);

  return { start, end };
};

// Check overlapping appointments for the same doctor.
const checkDoctorAvailability = async ({
  doctor,
  appointmentDate,
  startTime,
  endTime,
  excludeId,
}) => {
  const { start, end } = getAppointmentDateRange(appointmentDate);

  const filter = {
    doctor,
    appointmentDate: {
      $gte: start,
      $lt: end,
    },
    status: {
      $nin: ["Cancelled", "Completed"],
    },
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  };

  if (excludeId) {
    filter._id = { $ne: excludeId };
  }

  const conflict = await Appointment.findOne(filter);

  if (conflict) {
    throw new ApiError(
      409,
      "Doctor already has an appointment during this time"
    );
  }
};

// CREATE APPOINTMENT - Patient only
const createAppointment = asyncHandler(async (req, res) => {
  if (req.user.role !== "patient" || !isValidId(req.user.profileId)) {
    throw new ApiError(
      403,
      "Only patients can create appointments"
    );
  }

  const {
    doctor,
    hospital,
    department,
    specialization,
    appointmentDate,
    startTime,
    endTime,
    reason,
    symptoms,
    notes,
    appointmentType,
  } = req.body;

  if (
    !isValidId(doctor) ||
    !isValidId(hospital) ||
    !appointmentDate ||
    !startTime ||
    !endTime ||
    !reason?.trim?.()
  ) {
    throw new ApiError(
      400,
      "Valid doctor, hospital, date, time and reason are required"
    );
  }

  validateAppointmentTime(startTime, endTime);

  const dateRange = getAppointmentDateRange(appointmentDate);

  if (new Date(appointmentDate) < new Date()) {
    throw new ApiError(
      400,
      "Appointment date cannot be in the past"
    );
  }

  const verifiedDoctor = await Doctor.findOne({
    _id: doctor,
    accountStatus: "Active",
    isVerified: true,
    verificationStatus: "Verified",
    hospitals: {
      $elemMatch: {
        hospital,
        employmentStatus: {
          $in: ["Full-Time", "Part-Time", "Visiting", "Consultant"],
        },
      },
    },
  });

  if (!verifiedDoctor) {
    throw new ApiError(
      403,
      "Doctor is not verified or associated with this hospital"
    );
  }

  const activeHospital = await Hospital.findOne({
    _id: hospital,
    status: "Active",
    isDeleted: { $ne: true },
    "verification.isVerified": true,
    "verification.verificationStatus": "Verified",
  });

  if (!activeHospital) {
    throw new ApiError(
      403,
      "Hospital is not active or verified"
    );
  }

  await checkDoctorAvailability({
    doctor: verifiedDoctor._id,
    appointmentDate: dateRange.start,
    startTime,
    endTime,
  });

  const appointment = await Appointment.create({
    patient: req.user.profileId,
    doctor: verifiedDoctor._id,
    hospital: activeHospital._id,
    department,
    specialization,
    appointmentDate: dateRange.start,
    startTime,
    endTime,
    reason: reason.trim(),
    symptoms,
    notes,
    appointmentType,
  });

  return res.status(201).json(
    new ApiResponse(
      201,
      appointment,
      "Appointment created successfully"
    )
  );
});

// GET ALL APPOINTMENTS - Role scoped
const getAllAppointments = asyncHandler(async (req, res) => {
  const filter = getAppointmentScope(req.user);

  if (req.query.status) {
    filter.status = req.query.status;
  }

  if (req.query.date) {
    const { start, end } = getAppointmentDateRange(req.query.date);

    filter.appointmentDate = {
      $gte: start,
      $lt: end,
    };
  }

  const appointments = await populateAppointment(
    Appointment.find(filter)
  ).sort({
    appointmentDate: 1,
    startTime: 1,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      appointments,
      "Appointments fetched successfully"
    )
  );
});

// GET APPOINTMENT BY ID - Role scoped
const getAppointmentById = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    throw new ApiError(400, "Invalid appointment ID");
  }

  const scope = getAppointmentScope(req.user);

  const appointment = await populateAppointment(
    Appointment.findOne({
      _id: req.params.id,
      ...scope,
    })
  );

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }

  return res.status(200).json(
    new ApiResponse(
      200,
      appointment,
      "Appointment fetched successfully"
    )
  );
});

// UPDATE APPOINTMENT
const updateAppointment = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    throw new ApiError(400, "Invalid appointment ID");
  }

  const scope = getAppointmentScope(req.user);

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    ...scope,
  });

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }

  if (appointment.status === "Cancelled" ||
      appointment.status === "Completed") {
    throw new ApiError(
      400,
      "This appointment can no longer be updated"
    );
  }

  const role = req.user.role;

  const patientFields = [
    "appointmentDate",
    "startTime",
    "endTime",
    "reason",
    "symptoms",
    "notes",
    "appointmentType",
  ];

  const staffFields = [
    ...patientFields,
    "status",
    "meetingLink",
  ];

  const allowedFields =
    role === "patient" ? patientFields : staffFields;
if (role === "patient" && appointment.status !== "Scheduled") {

    throw new ApiError(
      403,
      "Patients can only update pending appointments"
    );
  }

  const changes = {};

  for (const field of allowedFields) {
    if (req.body[field] !== undefined) {
      changes[field] = req.body[field];
    }
  }

  const newStartTime = changes.startTime ?? appointment.startTime;
  const newEndTime = changes.endTime ?? appointment.endTime;
  const newDate = changes.appointmentDate ?? appointment.appointmentDate;

  validateAppointmentTime(newStartTime, newEndTime);

  if (changes.appointmentDate || changes.startTime || changes.endTime) {
    const { start } = getAppointmentDateRange(newDate);

    await checkDoctorAvailability({
      doctor: appointment.doctor,
      appointmentDate: start,
      startTime: newStartTime,
      endTime: newEndTime,
      excludeId: appointment._id,
    });

    appointment.appointmentDate = start;
  }

  if (
    changes.status !== undefined &&
    !["Scheduled", "Confirmed", "Completed", "No-Show"].includes(changes.status)
  ) {
    throw new ApiError(400, "Invalid appointment status transition");
  }

  Object.assign(appointment, changes);

  await appointment.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      appointment,
      "Appointment updated successfully"
    )
  );
});

// CANCEL APPOINTMENT - Authorized owner or staff
const cancelAppointment = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) {
    throw new ApiError(400, "Invalid appointment ID");
  }

  const scope = getAppointmentScope(req.user);

  const appointment = await Appointment.findOne({
    _id: req.params.id,
    ...scope,
  });

  if (!appointment) {
    throw new ApiError(404, "Appointment not found");
  }

  if (["Cancelled", "Completed"].includes(appointment.status)) {
    throw new ApiError(
      400,
      "This appointment cannot be cancelled"
    );
  }

  appointment.status = "Cancelled";
  appointment.cancellationReason =
    req.body.cancellationReason?.trim() ||
    "Appointment cancelled";

  appointment.cancelledAt = new Date();

  await appointment.save();

  return res.status(200).json(
    new ApiResponse(
      200,
      appointment,
      "Appointment cancelled successfully"
    )
  );
});

export {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
};
