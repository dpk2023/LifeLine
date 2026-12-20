const DonorProfile = require("../models/DonorProfile");
const BloodRequest = require("../models/BloodRequest");
const createNotification = require("../utils/notificationHelper");
// Get Nearby Matching Blood Requests
const getNearbyBloodRequests = async (req, res) => {
  try {
    const donor = await DonorProfile.findOne({
      user: req.user._id,
    });

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    if (donor.verificationStatus !== "verified") {
      return res.status(403).json({
        success: false,
        message: "Your donor profile is not verified yet.",
      });
    }

    if (!donor.isAvailable) {
      return res.status(403).json({
        success: false,
        message: "You are currently unavailable for donations.",
      });
    }

    const requests = await BloodRequest.find({
      bloodGroup: donor.bloodGroup,
      status: { $in: ["open", "partially_fulfilled"] },
      requester: { $ne: req.user._id },
      "donorResponses.donor": { $ne: donor._id },
      location: {
        $near: {
          $geometry: donor.location,
          $maxDistance: 50000,
        },
      },
    }).populate("requester", "name");

    return res.status(200).json({
      success: true,
      count: requests.length,
      requests,
    });
  } catch (error) {
    console.error("GET NEARBY REQUESTS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch nearby blood requests.",
    });
  }
};

// Search Nearby Donors (For Patients)
const searchNearbyDonors = async (req, res) => {
  try {
    const { bloodGroup, latitude, longitude, maxDistance = 50000 } = req.query;

    const validGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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

    const donors = await DonorProfile.find({
      bloodGroup,
      verificationStatus: "verified",
      isAvailable: true,
      location: {
        $near: {
          $geometry: {
            type: "Point",
            coordinates: [Number(longitude), Number(latitude)],
          },
          $maxDistance: Math.min(distance, 50000),
        },
      },
    }).populate("user", "name phone email");

    const results = donors.map((donor) => ({
      donorId: donor._id,
      name: donor.user?.name,
      phone: donor.user?.phone,
      email: donor.user?.email,
      bloodGroup: donor.bloodGroup,
      address: donor.address,
      totalDonations: donor.totalDonations,
      lastDonationDate: donor.lastDonationDate,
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
// Accept or Reject Blood Request
const respondToBloodRequest = async (req, res) => {
  try {
    const { action } = req.body;
    const { requestId } = req.params;

    if (!["accepted", "rejected"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be accepted or rejected.",
      });
    }

    const donor = await DonorProfile.findOne({
      user: req.user._id,
    });

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    if (donor.verificationStatus !== "verified" || !donor.isAvailable) {
      return res.status(403).json({
        success: false,
        message: "You must be verified and available to respond.",
      });
    }

    const bloodRequest = await BloodRequest.findById(requestId);

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found.",
      });
    }

    if (!["open", "partially_fulfilled"].includes(bloodRequest.status)) {
      return res.status(400).json({
        success: false,
        message: "This blood request is no longer active.",
      });
    }

    if (bloodRequest.bloodGroup !== donor.bloodGroup) {
      return res.status(403).json({
        success: false,
        message: "This request does not match your blood group.",
      });
    }

    const alreadyResponded = bloodRequest.donorResponses.some(
      (response) => response.donor?.toString() === donor._id.toString(),
    );

    if (alreadyResponded) {
      return res.status(409).json({
        success: false,
        message: "You have already responded to this request.",
      });
    }

    bloodRequest.donorResponses.push({
      donor: donor._id,
      status: action,
      respondedAt: new Date(),
    });

    await bloodRequest.save();
    await createNotification({
      user: bloodRequest.requester,
      title:
        action === "accepted"
          ? "Donor Accepted Your Request"
          : "Donor Rejected Your Request",
      message:
        action === "accepted"
          ? `${req.user.name} has accepted your blood request.`
          : `${req.user.name} has rejected your blood request.`,
      type: "donor_response",
      relatedRequest: bloodRequest._id,
    });

    return res.status(200).json({
      success: true,
      message: `Blood request ${action} successfully.`,
    });
  } catch (error) {
    console.error("RESPOND TO REQUEST ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to respond to blood request.",
    });
  }
};

module.exports = {
  getNearbyBloodRequests,
  respondToBloodRequest,
  searchNearbyDonors,
};
