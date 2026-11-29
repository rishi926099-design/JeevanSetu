
import { Router } from "express";

import verifyJWT from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createConsent,
  getAllConsents,
  getConsentById,
  getConsentsByPatient,
  updateConsent,
  revokeConsent,
  approveConsent,
} from "../controllers/ConsentController.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Create consent - Patient only
router.post(
  "/",
  authorizeRoles("patient"),
  createConsent
);

// Get all role-scoped consents
router.get(
  "/",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getAllConsents
);

// Get consents by patient
router.get(
  "/patient/:patientId",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getConsentsByPatient
);

// Get consent by ID
router.get(
  "/:id",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getConsentById
);

// Approve consent - Patient only
router.patch(
  "/:id/approve",
  authorizeRoles("patient"),
  approveConsent
);

// Update pending consent - Patient only
router.patch(
  "/:id",
  authorizeRoles("patient"),
  updateConsent
);

// Revoke consent - Patient only
router.patch(
  "/:id/revoke",
  authorizeRoles("patient"),
  revokeConsent
);

export default router;
