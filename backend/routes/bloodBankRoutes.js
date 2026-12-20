const express = require("express");
const router = express.Router();

const {
  registerBloodBank,
  getMyBloodBankProfile,
  updateBloodBankProfile,
  getNearbyBloodBanks,
} = require("../controllers/bloodBankController");

const { protect } = require("../middleware/authMiddleware");

const requireBloodBank = (req, res, next) => {
  if (!req.user.roles.includes("bloodBank")) {
    return res.status(403).json({
      success: false,
      message: "Only blood banks can access this resource.",
    });
  }

  next();
};

router.get("/nearby", protect, getNearbyBloodBanks);

router.post("/register", protect, registerBloodBank);

router.get("/profile", protect, requireBloodBank, getMyBloodBankProfile);

router.put("/profile", protect, requireBloodBank, updateBloodBankProfile);

module.exports = router;