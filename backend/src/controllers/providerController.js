const { pool } = require("../config/db");

async function getFacilities(req, res) {
  try {
    const [facilities] = await pool.execute(
      `SELECT
        id,
        name,
        facility_type,
        address,
        phone,
        latitude,
        longitude,
        reporting_status,
        created_at
       FROM facilities
       ORDER BY name ASC`
    );

    res.json({
      count: facilities.length,
      facilities
    });
  } catch (error) {
    console.error("Get facilities error:", error.message);

    res.status(500).json({
      message: "Failed to fetch facilities"
    });
  }
}

async function getFacilitiesByType(req, res) {
  try {
    const type = req.query.type;

    if (!type) {
      return res.status(400).json({
        message: "Facility type is required"
      });
    }

    const allowedTypes = ["HOSPITAL", "BLOOD_BANK"];

    const normalizedType = type.trim().toUpperCase();

    if (!allowedTypes.includes(normalizedType)) {
      return res.status(400).json({
        message: "Invalid facility type. Use HOSPITAL or BLOOD_BANK"
      });
    }

    const [facilities] = await pool.execute(
      `SELECT
        id,
        name,
        facility_type,
        address,
        phone,
        latitude,
        longitude,
        reporting_status
       FROM facilities
       WHERE facility_type = ?
       ORDER BY name ASC`,
      [normalizedType]
    );

    res.json({
      type: normalizedType,
      count: facilities.length,
      facilities
    });
  } catch (error) {
    console.error("Get facilities by type error:", error.message);

    res.status(500).json({
      message: "Failed to fetch facilities"
    });
  }
}

async function getFacilityById(req, res) {
  try {
    const facilityId = Number(req.params.id);

    if (!Number.isInteger(facilityId)) {
      return res.status(400).json({
        message: "Invalid facility ID"
      });
    }

    const [facilities] = await pool.execute(
      `SELECT
        id,
        name,
        facility_type,
        address,
        phone,
        latitude,
        longitude,
        reporting_status,
        created_at
       FROM facilities
       WHERE id = ?`,
      [facilityId]
    );

    if (facilities.length === 0) {
      return res.status(404).json({
        message: "Facility not found"
      });
    }

    res.json({
      facility: facilities[0]
    });
  } catch (error) {
    console.error("Get facility error:", error.message);

    res.status(500).json({
      message: "Failed to fetch facility"
    });
  }
}

module.exports = {
  getFacilities,
  getFacilitiesByType,
  getFacilityById
};
