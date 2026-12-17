const { pool } = require("../config/db");
const { calculateDistance } = require("../utils/distance");
async function getMedicines(req, res) {
  try {
    const [medicines] = await pool.execute(
      `SELECT id, name, dosage, category, created_at
       FROM medicines
       ORDER BY name ASC`
    );

    res.json({
      count: medicines.length,
      medicines
    });
  } catch (error) {
    console.error("Get medicines error:", error.message);

    res.status(500).json({
      message: "Failed to fetch medicines"
    });
  }
}

async function searchMedicines(req, res) {
  try {
    const { name, latitude, longitude } = req.query;

    if (!name || name.trim() === "") {
      return res.status(400).json({
        message: "Medicine name is required"
      });
    }

    const searchTerm = `%${name.trim()}%`;

    const [medicines] = await pool.execute(
      `SELECT
          m.id,
          m.name,
          m.dosage,
          m.category,
          mi.quantity,
          mi.available,
          p.id AS pharmacy_id,
          p.name AS pharmacy_name,
          p.address AS pharmacy_address,
          p.latitude,
          p.longitude
       FROM medicines m
       JOIN medicine_inventory mi
         ON m.id = mi.medicine_id
       JOIN pharmacies p
         ON mi.pharmacy_id = p.id
       WHERE m.name LIKE ?
         AND mi.available = 1
         AND mi.quantity > 0
       ORDER BY m.name ASC, p.name ASC`,
      [searchTerm]
    );
    let results = medicines;

    if (latitude && longitude) {
      const userLat = Number(latitude);
      const userLon = Number(longitude);

      results = medicines
        .map((medicine) => ({
          ...medicine,
          distance_km: calculateDistance(
            userLat,
            userLon,
            Number(medicine.latitude),
            Number(medicine.longitude)
          )
        }))
        .sort((a, b) => a.distance_km - b.distance_km);
    }
    res.json({
  count: results.length,
  medicines: results
});

  } catch (error) {
    console.error("Search medicines error:", error.message);

    res.status(500).json({
      message: "Failed to search medicines"
    });
  }
}
async function getMedicineAvailability(req, res) {
  try {
    const medicineId = Number(req.params.id);

    if (!Number.isInteger(medicineId)) {
      return res.status(400).json({
        message: "Invalid medicine ID"
      });
    }

    const [rows] = await pool.execute(
      `SELECT
          m.id AS medicine_id,
          m.name AS medicine_name,
          m.dosage,
          m.category,
          p.id AS pharmacy_id,
          p.name AS pharmacy_name,
          p.address,
          p.phone,
          p.latitude,
          p.longitude,
          p.reporting_status,
          mi.quantity,
          mi.available,
          mi.last_updated
       FROM medicines m
       LEFT JOIN medicine_inventory mi
          ON m.id = mi.medicine_id
       LEFT JOIN pharmacies p
          ON mi.pharmacy_id = p.id
       WHERE m.id = ?
         AND (
           mi.available = TRUE
           OR mi.available IS NULL
         )
         AND (
           p.reporting_status = 'ACTIVE'
           OR p.reporting_status IS NULL
         )
       ORDER BY p.name ASC`,
      [medicineId]
    );

    if (rows.length === 0) {
      const [medicine] = await pool.execute(
        `SELECT id, name, dosage, category
         FROM medicines
         WHERE id = ?`,
        [medicineId]
      );

      if (medicine.length === 0) {
        return res.status(404).json({
          message: "Medicine not found"
        });
      }

      return res.json({
        medicine: medicine[0],
        count: 0,
        pharmacies: []
      });
    }

    const medicine = {
      id: rows[0].medicine_id,
      name: rows[0].medicine_name,
      dosage: rows[0].dosage,
      category: rows[0].category
    };

    const pharmacies = rows
      .filter((row) => row.pharmacy_id !== null)
      .map((row) => ({
        id: row.pharmacy_id,
        name: row.pharmacy_name,
        address: row.address,
        phone: row.phone,
        latitude: row.latitude,
        longitude: row.longitude,
        reporting_status: row.reporting_status,
        quantity: row.quantity,
        available: Boolean(row.available),
        last_updated: row.last_updated
      }));

    res.json({
      medicine,
      count: pharmacies.length,
      pharmacies
    });
  } catch (error) {
    console.error("Get medicine availability error:", error.message);

    res.status(500).json({
      message: "Failed to fetch medicine availability"
    });
  }
}

module.exports = {
  getMedicines,
  searchMedicines,
  getMedicineAvailability
};
