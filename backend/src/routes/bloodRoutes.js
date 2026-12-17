const express = require("express");

const {
  getBloodGroups,
  getBloodAvailability
} = require("../controllers/bloodController");

const router = express.Router();

router.get("/groups", getBloodGroups);
router.get("/availability", getBloodAvailability);

module.exports = router;
