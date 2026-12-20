const express = require("express");
const router = express.Router();

const {
  createDonorProfile,
  getMyDonorProfile,
  getDonationHistory,
  registerAsDonor,
  updateDonorProfile,
  updateDonorAvailability,
  searchNearbyDonors,
} = require("../controllers/donorController");

const {
  getNearbyBloodRequests,
  respondToBloodRequest,
} = require("../controllers/donorRequestController");

const { protect } = require("../middleware/authMiddleware");

// Role Middleware
const requireDonor = (req, res, next) => {
  if (!req.user.roles.includes("donor")) {
    return res.status(403).json({
      success: false,
      message: "Only donors can access this resource.",
    });
  }

  next();
};

const requirePatient = (req, res, next) => {
  if (!req.user.roles.includes("patient")) {
    return res.status(403).json({
      success: false,
      message: "Only patients can search nearby donors.",
    });
  }

  next();
};

// Donor Registration
router.post("/register", protect, registerAsDonor);

// Nearby Donor Search (Patient Only)
router.get("/search", protect, requirePatient, searchNearbyDonors);

// Donor Protected Routes
router.use(protect, requireDonor);

router.get("/donation-history", getDonationHistory);

router.post("/profile", createDonorProfile);
router.get("/profile", getMyDonorProfile);
router.put("/profile", updateDonorProfile);
router.patch("/availability", updateDonorAvailability);

// Incoming Blood Requests
router.get("/requests", getNearbyBloodRequests);
router.patch("/requests/:requestId/respond", respondToBloodRequest);

module.exports = router;