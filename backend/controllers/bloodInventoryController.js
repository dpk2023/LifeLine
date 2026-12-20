const BloodInventory = require("../models/BloodInventory");
const BloodBank = require("../models/BloodBank");

// Initialize Blood Inventory
const initializeInventory = async (req, res) => {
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

    const bloodGroups = [
      "A+", "A-", "B+", "B-",
      "AB+", "AB-", "O+", "O-",
    ];

    const existingInventory = await BloodInventory.find({
      bloodBank: bloodBank._id,
    });

    const existingGroups = existingInventory.map(
      (item) => item.bloodGroup
    );

    const newInventory = bloodGroups
      .filter((group) => !existingGroups.includes(group))
      .map((group) => ({
        bloodBank: bloodBank._id,
        bloodGroup: group,
        availableUnits: 0,
      }));

    if (newInventory.length > 0) {
      await BloodInventory.insertMany(newInventory);
    }

    const inventory = await BloodInventory.find({
      bloodBank: bloodBank._id,
    }).sort({ bloodGroup: 1 });

    return res.status(200).json({
      success: true,
      message: "Blood inventory initialized successfully.",
      inventory,
    });
  } catch (error) {
    console.error("INITIALIZE INVENTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to initialize inventory.",
    });
  }
};

// Get Own Blood Inventory
const getMyInventory = async (req, res) => {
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

    const inventory = await BloodInventory.find({
      bloodBank: bloodBank._id,
    }).sort({ bloodGroup: 1 });

    return res.status(200).json({
      success: true,
      count: inventory.length,
      inventory,
    });
  } catch (error) {
    console.error("GET INVENTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch inventory.",
    });
  }
};

// Update Blood Inventory
const updateInventory = async (req, res) => {
  try {
    const { bloodGroup, availableUnits } = req.body;

    if (
      !bloodGroup ||
      availableUnits === undefined ||
      !Number.isInteger(Number(availableUnits)) ||
      Number(availableUnits) < 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid blood group and non-negative units are required.",
      });
    }

    const bloodBank = await BloodBank.findOne({
      user: req.user._id,
    });

    if (!bloodBank) {
      return res.status(404).json({
        success: false,
        message: "Blood bank profile not found.",
      });
    }

    if (bloodBank.verificationStatus !== "verified" || !bloodBank.isActive) {
      return res.status(403).json({
        success: false,
        message: "Only active and verified blood banks can update inventory.",
      });
    }

    const inventory = await BloodInventory.findOneAndUpdate(
      {
        bloodBank: bloodBank._id,
        bloodGroup,
      },
      {
        $set: {
          availableUnits: Number(availableUnits),
          lastUpdated: new Date(),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!inventory) {
      return res.status(404).json({
        success: false,
        message: "Inventory not found. Initialize inventory first.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully.",
      inventory,
    });
  } catch (error) {
    console.error("UPDATE INVENTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update inventory.",
    });
  }
};

// Search Blood Availability
// Search Blood Availability
const searchBloodAvailability = async (req, res) => {
  try {
    const { bloodGroup, latitude, longitude, maxDistance = 50000 } = req.query;

    const validGroups = [
      "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-",
    ];

    if (
      !validGroups.includes(bloodGroup) ||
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
        message: "Valid blood group and location are required.",
      });
    }

    const distance = Number(maxDistance);

    if (!Number.isFinite(distance) || distance <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid maximum distance.",
      });
    }

    const nearbyBanks = await BloodBank.find({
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
    }).select("name contactNumber email address location");

    const bankIds = nearbyBanks.map((bank) => bank._id);

    const inventory = await BloodInventory.find({
      bloodBank: { $in: bankIds },
      bloodGroup,
      availableUnits: { $gt: 0 },
    }).sort({ availableUnits: -1 });

    const bankMap = new Map(
      nearbyBanks.map((bank) => [bank._id.toString(), bank])
    );

    const results = inventory.map((item) => ({
      bloodBank: bankMap.get(item.bloodBank.toString()),
      bloodGroup: item.bloodGroup,
      availableUnits: item.availableUnits,
      lastUpdated: item.lastUpdated,
    }));

    return res.status(200).json({
      success: true,
      count: results.length,
      results,
    });
  } catch (error) {
    console.error("SEARCH BLOOD AVAILABILITY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search blood availability.",
    });
  }
};


module.exports = {
  initializeInventory,
  getMyInventory,
  updateInventory,
  searchBloodAvailability,
};