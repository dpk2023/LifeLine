const BloodRequest = require("../models/BloodRequest");

// Create Blood Request
const createBloodRequest = async (req, res) => {
  try {
    const {
      bloodGroup,
      unitsRequired,
      hospitalName,
      address,
      latitude,
      longitude,
      urgency,
      requiredBy,
    } = req.body;

    if (
      !bloodGroup ||
      !unitsRequired ||
      !hospitalName ||
      !address ||
      latitude === undefined ||
      longitude === undefined ||
      !urgency ||
      !requiredBy
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const validBloodGroups = [
      "A+",
      "A-",
      "B+",
      "B-",
      "AB+",
      "AB-",
      "O+",
      "O-",
    ];

    if (!validBloodGroups.includes(bloodGroup)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blood group",
      });
    }

    if (!Number.isInteger(Number(unitsRequired)) || Number(unitsRequired) < 1) {
      return res.status(400).json({
        success: false,
        message: "Units required must be a positive integer",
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
        message: "Invalid location coordinates",
      });
    }

    if (!["normal", "urgent", "critical"].includes(urgency)) {
      return res.status(400).json({
        success: false,
        message: "Invalid urgency level",
      });
    }

   const requestDate = new Date(requiredBy);

if (Number.isNaN(requestDate.getTime())) {
  return res.status(400).json({
    success: false,
    message: "Invalid required date",
  });
}

if (requestDate <= new Date()) {
  return res.status(400).json({
    success: false,
    message: "Required date must be in the future.",
  });
}

    const bloodRequest = await BloodRequest.create({
      requester: req.user._id,
      bloodGroup,
      unitsRequired: Number(unitsRequired),
      hospitalName: hospitalName.trim(),
      address: address.trim(),
      location: {
        type: "Point",
        coordinates: [Number(longitude), Number(latitude)],
      },
      urgency,
      requiredBy: requestDate,
    });

    return res.status(201).json({
      success: true,
      message: "Blood request created successfully",
      bloodRequest,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create blood request",
    });
  }
};

// Get Patient's Blood Requests
const getMyBloodRequests = async (req, res) => {
  try {
    const bloodRequests = await BloodRequest.find({
      requester: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bloodRequests.length,
      bloodRequests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch blood requests",
    });
  }
};

// Cancel Blood Request
const cancelBloodRequest = async (req, res) => {
  try {
    const { id } = req.params;

    const bloodRequest = await BloodRequest.findOne({
      _id: id,
      requester: req.user._id,
    });

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found.",
      });
    }

    if (bloodRequest.status === "cancelled") {
      return res.status(400).json({
        success: false,
        message: "Blood request is already cancelled.",
      });
    }

    if (bloodRequest.status === "fulfilled") {
      return res.status(400).json({
        success: false,
        message: "Fulfilled requests cannot be cancelled.",
      });
    }

    bloodRequest.status = "cancelled";

    await bloodRequest.save();

    return res.status(200).json({
      success: true,
      message: "Blood request cancelled successfully.",
      bloodRequest,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to cancel blood request.",
    });
  }
};

module.exports = {
  createBloodRequest,
  getMyBloodRequests,
  cancelBloodRequest,
};