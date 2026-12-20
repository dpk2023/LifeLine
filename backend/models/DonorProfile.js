const mongoose = require("mongoose");

const donorProfileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    bloodGroup: {
      type: String,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
      required: true,
    },

    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },

    address: {
      type: String,
      required: true,
    },

    isAvailable: {
      type: Boolean,
      default: true,
    },

    lastDonationDate: {
      type: Date,
      default: null,
    },

    verificationStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },

    totalDonations: {
      type: Number,
      default: 0,
      min: 0,
    },
        donationHistory: [
      {
        bloodRequest: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "BloodRequest",
          required: true,
        },

        donatedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

donorProfileSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("DonorProfile", donorProfileSchema);