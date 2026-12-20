const express = require("express");
const router = express.Router();

const {
  initializeInventory,
  getMyInventory,
  updateInventory,
  searchBloodAvailability,
} = require("../controllers/bloodInventoryController");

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

router.get("/search", protect, searchBloodAvailability);

router.use(protect, requireBloodBank);

router.post("/initialize", initializeInventory);
router.get("/my-inventory", getMyInventory);
router.put("/update", updateInventory);

module.exports = router;