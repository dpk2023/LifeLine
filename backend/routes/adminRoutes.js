const express = require("express");
const router = express.Router();

const {
  getPendingDonors,
  updateDonorVerification,
  getAllDonors,
  updateDonorAccountStatus,

  getAllBloodBanks,
  getPendingBloodBanks,
  updateBloodBankVerification,
  updateBloodBankAccountStatus,
} = require("../controllers/adminController");

const { protect } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/adminMiddleware");

// All admin routes require authentication and admin role
router.use(protect, requireAdmin);

// Donor Management
router.get("/donors/pending", getPendingDonors);
router.get("/donors", getAllDonors);
router.patch("/donors/:donorId/verification", updateDonorVerification);
router.patch("/donors/:donorId/account-status", updateDonorAccountStatus);

// Blood Bank Management
router.get("/blood-banks/pending", getPendingBloodBanks);
router.get("/blood-banks", getAllBloodBanks);
router.patch(
  "/blood-banks/:bloodBankId/verification",
  updateBloodBankVerification
);
router.patch(
  "/blood-banks/:bloodBankId/account-status",
  updateBloodBankAccountStatus
);

module.exports = router;