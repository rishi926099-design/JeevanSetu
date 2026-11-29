
import mongoose from "mongoose";

// Medicine Sub Schema
const medicineSchema = new mongoose.Schema(
  {
    medicineName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 150,
    },

    dosage: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    frequency: {
      type: String,
      required: true,
      enum: [
        "Once Daily",
        "Twice Daily",
        "Three Times Daily",
        "Four Times Daily",
        "Every 6 Hours",
        "Every 8 Hours",
        "Every 12 Hours",
        "Weekly",
        "SOS",
      ],
    },

    duration: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    route: {
      type: String,
      enum: [
        "Oral",
        "Injection",
        "IV",
        "IM",
        "Topical",
        "Inhalation",
        "Eye Drops",
        "Ear Drops",
        "Nasal",
        "Other",
      ],
      default: "Oral",
    },

    instructions: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    beforeMeal: {
      type: Boolean,
      default: false,
    },

    afterMeal: {
      type: Boolean,
      default: true,
      validate: {
        validator: function (value) {
          return !(value && this.beforeMeal);
        },
        message: "Medicine cannot be both before and after meal",
      },
    },
  },
  {
    _id: false,
  }
);

// Prescription Schema
const prescriptionSchema = new mongoose.Schema(
  {
    patient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Patient",
      required: true,
      index: true,
    },

    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      index: true,
    },

    hospital: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Hospital",
      required: true,
      index: true,
    },

    medicalRecord: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "MedicalRecord",
      required: true,
      index: true,
    },

    medicines: {
      type: [medicineSchema],
      required: true,
      validate: {
        validator: (value) =>
          Array.isArray(value) && value.length > 0,
        message: "At least one medicine is required",
      },
    },

    diagnosis: {
      type: String,
      trim: true,
      maxlength: 1000,
    },

    additionalInstructions: {
      type: String,
      trim: true,
      maxlength: 3000,
    },

    prescribedDate: {
      type: Date,
      default: Date.now,
    },

    validTill: {
      type: Date,
      default: null,
    },

    status: {
      type: String,
      enum: ["Active", "Completed", "Cancelled", "Expired"],
      default: "Active",
    },
  },
  {
    timestamps: true,
  }
);

// Date validation
prescriptionSchema.pre("validate", function () {
  if (
    this.validTill &&
    this.prescribedDate &&
    this.validTill <= this.prescribedDate
  ) {
    this.invalidate(
      "validTill",
      "Validity date must be later than prescribed date"
    );
  }
});

// Indexes
prescriptionSchema.index({
  patient: 1,
  prescribedDate: -1,
});

prescriptionSchema.index({
  doctor: 1,
  status: 1,
});

prescriptionSchema.index({
  hospital: 1,
  status: 1,
});

export const Prescription = mongoose.model(
  "Prescription",
  prescriptionSchema
);
