const express = require("express");
const router = express.Router();

const {
  createBloodRequest,
  getMyBloodRequests,
  cancelBloodRequest,
} = require("../controllers/bloodRequestController");

const { protect } = require("../middleware/authMiddleware");

const requirePatient = (req, res, next) => {
  if (!req.user.roles.includes("patient")) {
    return res.status(403).json({
      success: false,
      message: "Only patients can access blood requests.",
    });
  }

  next();
};

router.use(protect, requirePatient);
router.patch("/:id/cancel", cancelBloodRequest);
router.post("/", createBloodRequest);
router.get("/my-requests", getMyBloodRequests);

module.exports = router;