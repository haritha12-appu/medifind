const { calculateDistance } = require("../utils/distance");
const { pool } = require("../config/db");

async function getPharmacies(req, res) {
  try {
    const [pharmacies] = await pool.execute(
      `SELECT
        id,
        name,
        address,
        phone,
        latitude,
        longitude,
        reporting_status,
        created_at
       FROM pharmacies
       ORDER BY name ASC`
    );

        const { latitude, longitude } = req.query;
    let results = pharmacies;

    if (latitude && longitude) {
      const userLat = Number(latitude);
      const userLon = Number(longitude);

      if (Number.isFinite(userLat) && Number.isFinite(userLon)) {
        results = pharmacies
          .map((pharmacy) => ({
            ...pharmacy,
            distance_km: calculateDistance(
              userLat,
              userLon,
              Number(pharmacy.latitude),
              Number(pharmacy.longitude)
            )
          }))
          .sort((a, b) => a.distance_km - b.distance_km);
      }
    }

    res.json({
      count: results.length,
      pharmacies: results
    });
  } catch (error) {
    console.error("Get pharmacies error:", error.message);

    res.status(500).json({
      message: "Failed to fetch pharmacies"
    });
  }
}

async function getPharmacyById(req, res) {
  try {
    const pharmacyId = Number(req.params.id);

    if (!Number.isInteger(pharmacyId)) {
      return res.status(400).json({
        message: "Invalid pharmacy ID"
      });
    }

    const [pharmacies] = await pool.execute(
      `SELECT
        id,
        name,
        address,
        phone,
        latitude,
        longitude,
        reporting_status,
        created_at
       FROM pharmacies
       WHERE id = ?`,
      [pharmacyId]
    );

    if (pharmacies.length === 0) {
      return res.status(404).json({
        message: "Pharmacy not found"
      });
    }

    res.json({
      pharmacy: pharmacies[0]
    });
  } catch (error) {
    console.error("Get pharmacy error:", error.message);

    res.status(500).json({
      message: "Failed to fetch pharmacy"
    });
  }
}

async function getPharmacyMedicines(req, res) {
  try {
    const pharmacyId = Number(req.params.id);

    if (!Number.isInteger(pharmacyId)) {
      return res.status(400).json({
        message: "Invalid pharmacy ID"
      });
    }

    const [pharmacy] = await pool.execute(
      `SELECT
        id,
        name,
        address,
        phone,
        latitude,
        longitude,
        reporting_status
       FROM pharmacies
       WHERE id = ?`,
      [pharmacyId]
    );

    if (pharmacy.length === 0) {
      return res.status(404).json({
        message: "Pharmacy not found"
      });
    }

    const [medicines] = await pool.execute(
      `SELECT
        m.id,
        m.name,
        m.dosage,
        m.category,
        mi.quantity,
        mi.available,
        mi.last_updated
       FROM medicine_inventory mi
       INNER JOIN medicines m
          ON mi.medicine_id = m.id
       WHERE mi.pharmacy_id = ?
       ORDER BY m.name ASC`,
      [pharmacyId]
    );

    res.json({
      pharmacy: pharmacy[0],
      count: medicines.length,
      medicines: medicines.map((medicine) => ({
        ...medicine,
        available: Boolean(medicine.available)
      }))
    });
  } catch (error) {
    console.error("Get pharmacy medicines error:", error.message);

    res.status(500).json({
      message: "Failed to fetch pharmacy medicines"
    });
  }
}

module.exports = {
  getPharmacies,
  getPharmacyById,
  getPharmacyMedicines
};
