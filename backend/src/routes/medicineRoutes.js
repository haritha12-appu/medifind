const express = require("express");

const {
  getMedicines,
  searchMedicines,
  getMedicineAvailability
} = require("../controllers/medicineController");

const router = express.Router();

router.get("/", getMedicines);
router.get("/search", searchMedicines);
router.get("/:id/availability", getMedicineAvailability);

module.exports = router;
