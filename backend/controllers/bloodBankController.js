const BloodBank = require("../models/BloodBank");
const BloodInventory = require("../models/BloodInventory");
const User = require("../models/User");

// Register Blood Bank
const registerBloodBank = async (req, res) => {
  try {
    const {
      name,
      registrationNumber,
      contactNumber,
      email,
      address,
      latitude,
      longitude,
    } = req.body;

    if (
      !name ||
      !registrationNumber ||
      !contactNumber ||
      !email ||
      !address ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude)) ||
      Number(latitude) < -90 ||
      Number(latitude) > 90 ||
      Number(longitude) < -180 ||
      Number(longitude) > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid location coordinates.",
      });
    }

    const existingBank = await BloodBank.findOne({
      $or: [
        { user: req.user._id },
        { registrationNumber: registrationNumber.trim() },
      ],
    });

    if (existingBank) {
      return res.status(409).json({
        success: false,
        message: "Blood bank profile or registration number already exists.",
      });
    }

    const bloodBank = await BloodBank.create({
      user: req.user._id,
      name: name.trim(),
      registrationNumber: registrationNumber.trim(),
      contactNumber: contactNumber.trim(),
      email: email.trim().toLowerCase(),
      address: address.trim(),
      location: {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      },
    });

    if (!req.user.roles.includes("bloodBank")) {
      req.user.roles.push("bloodBank");
      await req.user.save();
    }

    return res.status(201).json({
      success: true,
      message: "Blood bank registered successfully. Verification is pending.",
      bloodBank,
    });
  } catch (error) {
    console.error("REGISTER BLOOD BANK ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to register blood bank.",
    });
  }
};

// Get Own Blood Bank Profile
const getMyBloodBankProfile = async (req, res) => {
  try {
    const bloodBank = await BloodBank.findOne({
      user: req.user._id,
    });

    if (!bloodBank) {
      return res.status(404).json({
        success: false,
        message: "Blood bank profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      bloodBank,
    });
  } catch (error) {
    console.error("GET BLOOD BANK PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch blood bank profile.",
    });
  }
};

// Update Blood Bank Profile
const updateBloodBankProfile = async (req, res) => {
  try {
    const {
      name,
      contactNumber,
      email,
      address,
      latitude,
      longitude,
    } = req.body;

    const bloodBank = await BloodBank.findOne({
      user: req.user._id,
    });

    if (!bloodBank) {
      return res.status(404).json({
        success: false,
        message: "Blood bank profile not found.",
      });
    }

    if (name !== undefined) bloodBank.name = name.trim();

    if (contactNumber !== undefined) {
      bloodBank.contactNumber = contactNumber.trim();
    }

    if (email !== undefined) {
      bloodBank.email = email.trim().toLowerCase();
    }

    if (address !== undefined) {
      bloodBank.address = address.trim();
    }

    if (latitude !== undefined || longitude !== undefined) {
      if (
        latitude === undefined ||
        longitude === undefined ||
        !Number.isFinite(Number(latitude)) ||
        !Number.isFinite(Number(longitude)) ||
        Number(latitude) < -90 ||
        Number(latitude) > 90 ||
        Number(longitude) < -180 ||
        Number(longitude) > 180
      ) {
        return res.status(400).json({
          success: false,
          message: "Both valid latitude and longitude are required.",
        });
      }

      bloodBank.location = {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      };
    }

    await bloodBank.save();

    return res.status(200).json({
      success: true,
      message: "Blood bank profile updated successfully.",
      bloodBank,
    });
  } catch (error) {
    console.error("UPDATE BLOOD BANK PROFILE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update blood bank profile.",
    });
  }
};

// Find Nearby Blood Banks with Complete Inventory
const getNearbyBloodBanks = async (req, res) => {
  try {
    const {
      latitude,
      longitude,
      maxDistance = 50000,
    } = req.query;

    if (
      latitude === undefined ||
      longitude === undefined ||
      !Number.isFinite(Number(latitude)) ||
      !Number.isFinite(Number(longitude)) ||
      Number(latitude) < -90 ||
      Number(latitude) > 90 ||
      Number(longitude) < -180 ||
      Number(longitude) > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid latitude and longitude are required.",
      });
    }

    const distance = Number(maxDistance);

    if (
      !Number.isFinite(distance) ||
      distance <= 0 ||
      distance > 100000
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid maximum distance.",
      });
    }

    const bloodBanks = await BloodBank.find({
      verificationStatus: "verified",
      isActive: true,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [Number(longitude), Number(latitude)],
          },
          $maxDistance: distance,
        },
      },
    }).lean();

    const bloodBankIds = bloodBanks.map((bank) => bank._id);

    const inventories = await BloodInventory.find({
      bloodBank: { $in: bloodBankIds },
    }).lean();

    const inventoryMap = {};

    inventories.forEach((item) => {
      const bankId = item.bloodBank.toString();

      if (!inventoryMap[bankId]) {
        inventoryMap[bankId] = [];
      }

      inventoryMap[bankId].push({
        bloodGroup: item.bloodGroup,
        availableUnits: item.availableUnits,
        lastUpdated: item.lastUpdated,
      });
    });

    const banksWithInventory = bloodBanks.map((bank) => ({
      ...bank,
      inventory: inventoryMap[bank._id.toString()] || [],
    }));

    return res.status(200).json({
      success: true,
      count: banksWithInventory.length,
      bloodBanks: banksWithInventory,
    });
  } catch (error) {
    console.error("GET NEARBY BLOOD BANKS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to find nearby blood banks.",
    });
  }
};

module.exports = {
  registerBloodBank,
  getMyBloodBankProfile,
  updateBloodBankProfile,
  getNearbyBloodBanks,
};
