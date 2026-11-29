
import { Router } from "express";

import verifyJWT from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  cancelAppointment,
} from "../controllers/AppointmentController.js";

const router = Router();

router.use(verifyJWT);

// Create appointment - Patient only
router.post(
  "/",
  authorizeRoles("patient"),
  createAppointment
);

// Get all scoped appointments
router.get(
  "/",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getAllAppointments
);

// Cancel appointment
router.patch(
  "/:id/cancel",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  cancelAppointment
);

// Update appointment
router.patch(
  "/:id",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  updateAppointment
);

// Get appointment by ID
router.get(
  "/:id",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getAppointmentById
);

export default router;
