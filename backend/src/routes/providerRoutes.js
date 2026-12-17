const express = require("express");

const {
  getFacilities,
  getFacilitiesByType,
  getFacilityById
} = require("../controllers/providerController");

const router = express.Router();

router.get("/", getFacilities);
router.get("/type", getFacilitiesByType);
router.get("/:id", getFacilityById);

module.exports = router;
