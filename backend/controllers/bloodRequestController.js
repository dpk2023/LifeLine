const BloodRequest = require("../models/BloodRequest");
const DonorProfile = require("../models/DonorProfile");
const createNotification = require("../utils/notificationHelper");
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

    const validBloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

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

    const nearbyDonors = await DonorProfile.find({
  bloodGroup,
  verificationStatus: "verified",
  isAvailable: true,
  user: { $ne: req.user._id },
  location: {
    $near: {
      $geometry: bloodRequest.location,
      $maxDistance: 50000,
    },
  },
}).populate("user", "name isActive");

const notificationPromises = nearbyDonors
  .filter((donor) => donor.user && donor.user.isActive)
  .map((donor) =>
    createNotification({
      user: donor.user._id,
      title: "New Blood Request Nearby",
      message: `${bloodGroup} blood required at ${hospitalName}. Please check the new request.`,
      type: "new_request",
      relatedRequest: bloodRequest._id,
    })
  );

await Promise.all(notificationPromises);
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
    })
      .populate("donorResponses.donor", "bloodGroup user")
      .populate({
        path: "donorResponses.donor",
        populate: {
          path: "user",
          select: "name email phone",
        },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: bloodRequests.length,
      bloodRequests,
    });
  } catch (error) {
    console.error("GET MY BLOOD REQUESTS ERROR:", error);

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
    const acceptedDonors = bloodRequest.donorResponses.filter(
  (response) => response.status === "accepted"
);

const notificationPromises = acceptedDonors.map(async (response) => {
  const donor = await DonorProfile.findById(response.donor);

  if (donor) {
    return createNotification({
      user: donor.user,
      title: "Blood Request Cancelled",
      message: `The blood request for ${bloodRequest.bloodGroup} at ${bloodRequest.hospitalName} has been cancelled by the patient.`,
      type: "request_cancelled",
      relatedRequest: bloodRequest._id,
    });
  }
});

await Promise.all(notificationPromises);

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

// Confirm Donation Completion
// Confirm Donation Completion
const confirmDonation = async (req, res) => {
  try {
    const { id, donorId } = req.params;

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

    if (
      bloodRequest.status === "cancelled" ||
      bloodRequest.status === "fulfilled"
    ) {
      return res.status(400).json({
        success: false,
        message: "This blood request cannot be completed.",
      });
    }

    const donorResponse = bloodRequest.donorResponses.find(
      (response) => response.donor?.toString() === donorId,
    );

    if (!donorResponse) {
      return res.status(404).json({
        success: false,
        message: "Donor response not found.",
      });
    }

    if (donorResponse.status !== "accepted") {
      return res.status(400).json({
        success: false,
        message: "Only accepted donations can be confirmed.",
      });
    }

    const completedDonations = bloodRequest.donorResponses.filter(
      (response) => response.status === "completed",
    ).length;

    if (completedDonations >= bloodRequest.unitsRequired) {
      return res.status(400).json({
        success: false,
        message: "Required donation units are already fulfilled.",
      });
    }

    const donor = await DonorProfile.findById(donorId);

    if (!donor) {
      return res.status(404).json({
        success: false,
        message: "Donor profile not found.",
      });
    }

    const donationExists = (donor.donationHistory || []).some(
      (entry) => entry.bloodRequest?.toString() === id,
    );

    if (donationExists) {
      return res.status(400).json({
        success: false,
        message: "This donation has already been recorded.",
      });
    }

    const donationDate = new Date();

    // Update donor donation history
    donor.donationHistory.push({
      bloodRequest: bloodRequest._id,
      donatedAt: donationDate,
    });

    donor.totalDonations += 1;
    donor.lastDonationDate = donationDate;

    await donor.save();

    // Mark donor response as completed
    donorResponse.status = "completed";
    donorResponse.respondedAt = donationDate;

    // Calculate completed donations
    const totalCompleted = bloodRequest.donorResponses.filter(
      (response) => response.status === "completed",
    ).length;

    // Update request status
    if (totalCompleted >= bloodRequest.unitsRequired) {
      bloodRequest.status = "fulfilled";
    } else if (totalCompleted > 0) {
      bloodRequest.status = "partially_fulfilled";
    }

    await bloodRequest.save();
    await createNotification({
      user: donor.user,
      title: "Donation Completed",
      message: `${req.user.name} has confirmed your blood donation. Thank you for saving a life!`,
      type: "donation_completed",
      relatedRequest: bloodRequest._id,
    });

    return res.status(200).json({
      success: true,
      message: "Donation confirmed successfully.",
      completedUnits: totalCompleted,
      requiredUnits: bloodRequest.unitsRequired,
      remainingUnits: Math.max(0, bloodRequest.unitsRequired - totalCompleted),
      totalDonations: donor.totalDonations,
      bloodRequest,
    });
  } catch (error) {
    console.error("CONFIRM DONATION ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to confirm donation.",
    });
  }
};

// Get Blood Request Tracking
const getRequestTracking = async (req, res) => {
  try {
    const { id } = req.params;

    const bloodRequest = await BloodRequest.findOne({
      _id: id,
      requester: req.user._id,
    }).populate({
      path: "donorResponses.donor",
      select: "bloodGroup user",
      populate: {
        path: "user",
        select: "name",
      },
    });

    if (!bloodRequest) {
      return res.status(404).json({
        success: false,
        message: "Blood request not found.",
      });
    }

    const completedUnits = bloodRequest.donorResponses.filter(
      (response) => response.status === "completed"
    ).length;

    const remainingUnits = Math.max(
      0,
      bloodRequest.unitsRequired - completedUnits
    );

    const timeline = [
      {
        title: "Blood Request Created",
        description: "Your blood request was successfully created.",
        date: bloodRequest.createdAt,
        status: "completed",
      },
    ];

    bloodRequest.donorResponses.forEach((response) => {
      const donorName = response.donor?.user?.name || "Donor";

      if (response.status === "accepted") {
        timeline.push({
          title: "Donor Accepted",
          description: `${donorName} accepted your request.`,
          date: response.respondedAt,
          status: "completed",
        });
      }

      if (response.status === "rejected") {
        timeline.push({
          title: "Donor Rejected",
          description: `${donorName} rejected your request.`,
          date: response.respondedAt,
          status: "completed",
        });
      }

      if (response.status === "completed") {
        timeline.push({
          title: "Donation Completed",
          description: `${donorName} completed the donation.`,
          date: response.respondedAt,
          status: "completed",
        });
      }
    });

    if (bloodRequest.status === "cancelled") {
      timeline.push({
        title: "Request Cancelled",
        description: "This blood request was cancelled.",
        date: bloodRequest.updatedAt,
        status: "completed",
      });
    }

    timeline.sort(
      (a, b) => new Date(a.date) - new Date(b.date)
    );

    return res.status(200).json({
      success: true,
      tracking: {
        requestId: bloodRequest._id,
        bloodGroup: bloodRequest.bloodGroup,
        hospitalName: bloodRequest.hospitalName,
        unitsRequired: bloodRequest.unitsRequired,
        completedUnits,
        remainingUnits,
        status: bloodRequest.status,
        createdAt: bloodRequest.createdAt,
        requiredBy: bloodRequest.requiredBy,
        donorResponses: bloodRequest.donorResponses,
        timeline,
      },
    });
  } catch (error) {
    console.error("REQUEST TRACKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch request tracking.",
    });
  }
};

module.exports = {
  createBloodRequest,
  getMyBloodRequests,
  cancelBloodRequest,
  confirmDonation,
  getRequestTracking,
};
