const DonorProfile = require("../models/DonorProfile");

// Create Donor Profile
const createDonorProfile = async (req, res) => {
  try {
    const { bloodGroup, address, latitude, longitude, lastDonationDate } = req.body;

    if (
      !bloodGroup ||
      !address ||
      latitude === undefined ||
      longitude === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "All required fields must be provided.",
      });
    }

    const existingProfile = await DonorProfile.findOne({
      user: req.user._id,
    });

    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: "Donor profile already exists.",
      });
    }

    const donorProfile = await DonorProfile.create({
      user: req.user._id,
      bloodGroup,
      address,
      location: {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      },
      lastDonationDate: lastDonationDate || null,
    });

    return res.status(201).json({
      success: true,
      message: "Donor profile created successfully.",
      donorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create donor profile.",
    });
  }
};

// Get My Donor Profile
const getMyDonorProfile = async (req, res) => {
  try {
    const donorProfile = await DonorProfile.findOne({
      user: req.user._id,
    });

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      donorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch donor profile.",
    });
  }
};

// Get Donation History
const getDonationHistory = async (req, res) => {
  try {
    const donorProfile = await DonorProfile.findOne({
      user: req.user._id,
    })
      .populate({
        path: "donationHistory.bloodRequest",
        select: "bloodGroup hospitalName address urgency requiredBy",
      })
      .lean();

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    const donationHistory = (donorProfile.donationHistory || [])
      .filter((entry) => entry.bloodRequest)
      .sort(
        (a, b) => new Date(b.donatedAt) - new Date(a.donatedAt)
      );

    return res.status(200).json({
      success: true,
      totalDonations: donorProfile.totalDonations,
      count: donationHistory.length,
      donationHistory,
    });
  } catch (error) {
    console.error("GET DONATION HISTORY ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch donation history.",
    });
  }
};

// Update Donor Profile
const updateDonorProfile = async (req, res) => {
  try {
    const {
      bloodGroup,
      address,
      latitude,
      longitude,
      lastDonationDate,
    } = req.body;

    const donorProfile = await DonorProfile.findOne({
      user: req.user._id,
    });

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    if (bloodGroup !== undefined) {
      const validGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

      if (!validGroups.includes(bloodGroup)) {
        return res.status(400).json({
          success: false,
          message: "Invalid blood group.",
        });
      }

      donorProfile.bloodGroup = bloodGroup;
    }

    if (address !== undefined) {
      if (typeof address !== "string" || !address.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid address.",
        });
      }

      donorProfile.address = address.trim();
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
          message: "Invalid location coordinates.",
        });
      }

      donorProfile.location = {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      };
    }

    if (lastDonationDate !== undefined) {
      if (lastDonationDate === null || lastDonationDate === "") {
        donorProfile.lastDonationDate = null;
      } else {
        const date = new Date(lastDonationDate);

        if (Number.isNaN(date.getTime()) || date > new Date()) {
          return res.status(400).json({
            success: false,
            message: "Invalid last donation date.",
          });
        }

        donorProfile.lastDonationDate = date;
      }
    }

    await donorProfile.save();

    return res.status(200).json({
      success: true,
      message: "Donor profile updated successfully.",
      donorProfile,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update donor profile.",
    });
  }
};

// Update Donor Availability
const updateDonorAvailability = async (req, res) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isAvailable must be a boolean.",
      });
    }

    const donorProfile = await DonorProfile.findOneAndUpdate(
      { user: req.user._id },
      { isAvailable },
      { new: true, runValidators: true }
    );

    if (!donorProfile) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Availability updated successfully.",
      isAvailable: donorProfile.isAvailable,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update availability.",
    });
  }
};

// Register as Donor
const registerAsDonor = async (req, res) => {
  try {
    const user = req.user;

    if (user.roles.includes("donor")) {
      return res.status(409).json({
        success: false,
        message: "You are already registered as a donor.",
      });
    }

    user.roles.push("donor");
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Donor role added successfully.",
      roles: user.roles,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to register as donor.",
    });
  }
};
// Search Nearby Donors
const searchNearbyDonors = async (req, res) => {
  try {
    const {
      bloodGroup,
      latitude,
      longitude,
      maxDistance = 50000,
    } = req.query;

    const validGroups = [
      "A+", "A-", "B+", "B-",
      "AB+", "AB-", "O+", "O-",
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

    if (
      !Number.isFinite(distance) ||
      distance <= 0 ||
      distance > 100000
    ) {
      return res.status(400).json({
        success: false,
        message: "Maximum search distance must be between 1 and 100000 meters.",
      });
    }

    const donors = await DonorProfile.find({
      bloodGroup,
      isAvailable: true,
      verificationStatus: "verified",
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [
              Number(longitude),
              Number(latitude),
            ],
          },
          $maxDistance: distance,
        },
      },
    })
      .populate({
        path: "user",
        select: "name email phone isActive",
      })
      .lean();

    const results = donors
      .filter((donor) => donor.user && donor.user.isActive)
      .map((donor) => ({
        donorId: donor._id,
        name: donor.user.name,
        email: donor.user.email,
        phone: donor.user.phone,
        bloodGroup: donor.bloodGroup,
        address: donor.address,
        lastDonationDate: donor.lastDonationDate,
        totalDonations: donor.totalDonations,
        isAvailable: donor.isAvailable,
      }));

    return res.status(200).json({
      success: true,
      count: results.length,
      donors: results,
    });
  } catch (error) {
    console.error("SEARCH NEARBY DONORS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to search nearby donors.",
    });
  }
};

module.exports = {
  createDonorProfile,
  getMyDonorProfile,
  getDonationHistory,
  registerAsDonor,
  updateDonorProfile,
  updateDonorAvailability,
  searchNearbyDonors,
};