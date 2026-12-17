const express = require("express");

const {
  getPharmacies,
  getPharmacyById,
  getPharmacyMedicines
} = require("../controllers/pharmacyController");

const router = express.Router();

router.get("/", getPharmacies);
router.get("/:id", getPharmacyById);
router.get("/:id/medicines", getPharmacyMedicines);

module.exports = router;
