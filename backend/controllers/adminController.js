const DonorProfile = require("../models/DonorProfile");
const BloodBank = require("../models/BloodBank");
const User = require("../models/User");

// Get All Pending Donors
const getPendingDonors = async (req, res) => {
  try {
    const donors = await DonorProfile.find({
      verificationStatus: "pending",
    })
      .populate("user", "name email phone")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donors.length,
      donors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending donors.",
    });
  }
};

// Update Donor Verification
const updateDonorVerification = async (req, res) => {
  try {
    const { status } = req.body;
    const { donorId } = req.params;

    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification status.",
      });
    }

    const donor = await DonorProfile.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found.",
      });
    }

    donor.verificationStatus = status;
    await donor.save();

    return res.status(200).json({
      success: true,
      message: `Donor ${status} successfully.`,
      donor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update donor verification.",
    });
  }
};

// Update Donor Account Status
const updateDonorAccountStatus = async (req, res) => {
  try {
    const { donorId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    const donor = await DonorProfile.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor not found.",
      });
    }

    const user = await User.findById(donor.user);

    if (!user || !user.roles.includes("donor")) {
      return res.status(404).json({
        success: false,
        message: "Donor account not found.",
      });
    }

    user.isActive = isActive;
    await user.save();

    return res.status(200).json({
      success: true,
      message: `Donor account ${isActive ? "activated" : "deactivated"} successfully.`,
      isActive: user.isActive,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update donor account status.",
    });
  }
};

// Get All Donors
const getAllDonors = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status && status !== "all") {
      if (!["pending", "verified", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid verification status.",
        });
      }

      filter.verificationStatus = status;
    }

    const donors = await DonorProfile.find(filter)
      .populate("user", "name email phone isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: donors.length,
      donors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch donors.",
    });
  }
};

// =====================================
// BLOOD BANK MANAGEMENT
// =====================================

// Get All Blood Banks
const getAllBloodBanks = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};

    if (status && status !== "all") {
      if (!["pending", "verified", "rejected"].includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid verification status.",
        });
      }

      filter.verificationStatus = status;
    }

    const bloodBanks = await BloodBank.find(filter)
      .populate("user", "name email phone isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bloodBanks.length,
      bloodBanks,
    });
  } catch (error) {
    console.error("GET ALL BLOOD BANKS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch blood banks.",
    });
  }
};

// Get Pending Blood Banks
const getPendingBloodBanks = async (req, res) => {
  try {
    const bloodBanks = await BloodBank.find({
      verificationStatus: "pending",
    })
      .populate("user", "name email phone isActive")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bloodBanks.length,
      bloodBanks,
    });
  } catch (error) {
    console.error("GET PENDING BLOOD BANKS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch pending blood banks.",
    });
  }
};

// Update Blood Bank Verification
const updateBloodBankVerification = async (req, res) => {
  try {
    const { bloodBankId } = req.params;
    const { status } = req.body;

    if (!["verified", "rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid verification status.",
      });
    }

    const bloodBank = await BloodBank.findById(bloodBankId);

    if (!bloodBank) {
      return res.status(404).json({
        success: false,
        message: "Blood bank not found.",
      });
    }

    bloodBank.verificationStatus = status;

    await bloodBank.save();

    return res.status(200).json({
      success: true,
      message: `Blood bank ${status} successfully.`,
      bloodBank,
    });
  } catch (error) {
    console.error("UPDATE BLOOD BANK VERIFICATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update blood bank verification.",
    });
  }
};

// Update Blood Bank Account Status
const updateBloodBankAccountStatus = async (req, res) => {
  try {
    const { bloodBankId } = req.params;
    const { isActive } = req.body;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Invalid account status.",
      });
    }

    const bloodBank = await BloodBank.findById(bloodBankId);

    if (!bloodBank) {
      return res.status(404).json({
        success: false,
        message: "Blood bank not found.",
      });
    }

    const user = await User.findById(bloodBank.user);

    if (!user || !user.roles.includes("bloodBank")) {
      return res.status(404).json({
        success: false,
        message: "Blood bank account not found.",
      });
    }

    // Update both account and blood bank status
    user.isActive = isActive;
    bloodBank.isActive = isActive;

    await Promise.all([
      user.save(),
      bloodBank.save(),
    ]);

    return res.status(200).json({
      success: true,
      message: `Blood bank account ${isActive ? "activated" : "deactivated"} successfully.`,
      isActive,
    });
  } catch (error) {
    console.error("UPDATE BLOOD BANK STATUS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update blood bank account status.",
    });
  }
};

module.exports = {
  getPendingDonors,
  updateDonorVerification,
  getAllDonors,
  updateDonorAccountStatus,

  getAllBloodBanks,
  getPendingBloodBanks,
  updateBloodBankVerification,
  updateBloodBankAccountStatus,
};