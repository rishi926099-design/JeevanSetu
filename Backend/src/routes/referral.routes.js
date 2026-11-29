
import { Router } from "express";
import verifyJWT from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

import {
  createReferral,
  getAllReferrals,
  getSentReferrals,
  getReceivedReferrals,
  getReferralById,
  getReferralsByPatient,
  decideReferral,
  completeReferral,
  cancelReferral,
} from "../controllers/ReferralController.js";

const router = Router();

// All referral routes require authentication
router.use(verifyJWT);

// Create referral - Doctor only
router.post(
  "/",
  authorizeRoles("doctor"),
  createReferral
);

// Sent referrals
router.get(
  "/sent",
  authorizeRoles("doctor", "hospitalAdmin", "superAdmin"),
  getSentReferrals
);

// Received referrals
router.get(
  "/received",
  authorizeRoles("hospitalAdmin", "superAdmin"),
  getReceivedReferrals
);

// Get referrals based on logged-in user's role
router.get(
  "/",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getAllReferrals
);

// Get referrals for a specific patient
router.get(
  "/patient/:patientId",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getReferralsByPatient
);

// Accept or reject referral - Receiving Hospital Admin only
router.patch(
  "/:id/decision",
  authorizeRoles("hospitalAdmin"),
  decideReferral
);

// Complete accepted referral
router.patch(
  "/:id/complete",
  authorizeRoles("doctor", "hospitalAdmin"),
  completeReferral
);

// Cancel pending referral - Doctor only
router.patch(
  "/:id/cancel",
  authorizeRoles("doctor"),
  cancelReferral
);

// Get a single referral
router.get(
  "/:id",
  authorizeRoles("patient", "doctor", "hospitalAdmin", "superAdmin"),
  getReferralById
);

export default router;
