
import mongoose from "mongoose";

const consentSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },

    grantedToHospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
      index: true,
    },

    grantedToDoctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      default: null,
    },

    medicalRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalRecord",
      default: null,
    },

    consentType: {
      type: String,
      required: true,
      enum: [
        "Medical Record Access",
        "Referral",
        "Prescription Access",
        "Lab Report Access",
        "Emergency Access",
        "Full Health Record",
      ],
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000,
    },

    accessLevel: {
      type: String,
      required: true,
      enum: ["Read", "Read & Download", "Full Access"],
      default: "Read",
    },

    status: {
      type: String,
      enum: [
        "Pending",
        "Approved",
        "Rejected",
        "Revoked",
        "Expired",
      ],
      default: "Pending",
      index: true,
    },

    grantedAt: {
      type: Date,
      default: Date.now,
    },

    expiresAt: {
      type: Date,
      default: null,
    },

    revokedAt: {
      type: Date,
      default: null,
    },

    revokedReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    ipAddress: {
      type: String,
      trim: true,
    },

    deviceInfo: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Expiry must be later than grant date.
consentSchema.pre("validate", function () {
  if (
    this.expiresAt &&
    this.grantedAt &&
    this.expiresAt <= this.grantedAt
  ) {
    this.invalidate(
      "expiresAt",
      "Consent expiry must be later than grant date"
    );
  }
});

// Query optimization
consentSchema.index({
  patient: 1,
  grantedToHospital: 1,
  status: 1,
  consentType: 1,
});

consentSchema.index({
  grantedToDoctor: 1,
  patient: 1,
  status: 1,
  consentType: 1,
});

consentSchema.index({
  patient: 1,
  medicalRecord: 1,
  status: 1,
});

consentSchema.index({
  expiresAt: 1,
});

export const Consent = mongoose.model("Consent", consentSchema);
