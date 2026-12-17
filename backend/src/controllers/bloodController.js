const { pool } = require("../config/db");
const { calculateDistance } = require("../utils/distance");

async function getBloodGroups(req, res) {
  try {
    const [groups] = await pool.execute(
      `SELECT id, blood_group
       FROM blood_groups
       ORDER BY id ASC`
    );

    res.json({
      count: groups.length,
      blood_groups: groups
    });
  } catch (error) {
    console.error("Get blood groups error:", error.message);

    res.status(500).json({
      message: "Failed to fetch blood groups"
    });
  }
}

async function getBloodAvailability(req, res) {
  try {
    const { group, latitude, longitude } = req.query;

    if (!group || group.trim() === "") {
      return res.status(400).json({
        message: "Blood group is required"
      });
    }

    const [rows] = await pool.execute(
      `SELECT
          bg.id AS blood_group_id,
          bg.blood_group,
          f.id AS facility_id,
          f.name AS facility_name,
          f.facility_type,
          f.address,
          f.phone,
          f.latitude,
          f.longitude,
          f.reporting_status,
          bi.quantity_units,
          bi.available,
          bi.last_updated
       FROM blood_groups bg
       LEFT JOIN blood_inventory bi
          ON bg.id = bi.blood_group_id
       LEFT JOIN facilities f
          ON bi.facility_id = f.id
       WHERE bg.blood_group = ?
         AND (
           bi.available = TRUE
           OR bi.available IS NULL
         )
         AND (
           f.reporting_status = 'ACTIVE'
           OR f.reporting_status IS NULL
         )
       ORDER BY f.name ASC`,
      [group.trim()]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        message: "Blood group not found"
      });
    }

    let facilities = rows
      .filter((row) => row.facility_id !== null)
      .map((row) => ({
        id: row.facility_id,
        name: row.facility_name,
        facility_type: row.facility_type,
        address: row.address,
        phone: row.phone,
        latitude: row.latitude,
        longitude: row.longitude,
        reporting_status: row.reporting_status,
        quantity_units: row.quantity_units,
        available: Boolean(row.available),
        last_updated: row.last_updated
      }));

    // Calculate distance from user's current location
    if (latitude && longitude) {
      const userLat = Number(latitude);
      const userLon = Number(longitude);

      if (
        Number.isFinite(userLat) &&
        Number.isFinite(userLon)
      ) {
        facilities = facilities
          .map((facility) => ({
            ...facility,
            distance_km: calculateDistance(
              userLat,
              userLon,
              Number(facility.latitude),
              Number(facility.longitude)
            )
          }))
          .sort((a, b) => a.distance_km - b.distance_km);
      }
    }

    res.json({
      blood_group: rows[0].blood_group,
      count: facilities.length,
      facilities
    });

  } catch (error) {
    console.error(
      "Get blood availability error:",
      error.message
    );

    res.status(500).json({
      message: "Failed to fetch blood availability"
    });
  }
}
module.exports = {
  getBloodGroups,
  getBloodAvailability
};
