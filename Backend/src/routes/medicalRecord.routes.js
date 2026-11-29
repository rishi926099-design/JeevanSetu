
import { Router } from "express";

import verifyJWT from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";
import checkConsent from "../middleware/consentMiddleware.js";
import checkResourceAccess from "../middleware/resourceAuthorizationMiddleware.js";

import {
  createMedicalRecord,
  getAllMedicalRecords,
  getMedicalRecordById,
  updateMedicalRecord,
  deleteMedicalRecord,
} from "../controllers/MedicalRecordController.js";

const router = Router();

// All routes require authentication
router.use(verifyJWT);

// Create medical record
router.post(
  "/",
  authorizeRoles("doctor"),
  checkConsent,
  createMedicalRecord
);

// Get medical records
// Controller must apply patient/doctor/hospital-level filtering
router.get(
  "/",
  authorizeRoles(
    "patient",
    "doctor",
    "hospitalAdmin",
    "superAdmin"
  ),
  getAllMedicalRecords
);

// Get medical record by ID
router.get(
  "/:id",
  authorizeRoles(
    "patient",
    "doctor",
    "hospitalAdmin",
    "superAdmin"
  ),
  checkResourceAccess("MedicalRecord"),
  getMedicalRecordById
);

// Update medical record
router.patch(
  "/:id",
  authorizeRoles("doctor", "superAdmin"),
  checkResourceAccess("MedicalRecord"),
  updateMedicalRecord
);

router.patch(
  "/:id/archive",
  authorizeRoles("superAdmin"),
  checkResourceAccess("MedicalRecord"),
  deleteMedicalRecord
  
);

export default router;
