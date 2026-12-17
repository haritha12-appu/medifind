const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { testConnection } = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const medicineRoutes = require("./routes/medicineRoutes");
const pharmacyRoutes = require("./routes/pharmacyRoutes");
const bloodRoutes = require("./routes/bloodRoutes");
const providerRoutes = require("./routes/providerRoutes");

const app = express();

app.use(
  cors({
    origin: true
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "MediFind Backend API is running"
  });
});

app.get("/health", (req, res) => {
  res.json({
    status: "healthy"
  });
});

app.use("/api/auth", authRoutes);
app.use("/api/medicines", medicineRoutes);
app.use("/api/pharmacies", pharmacyRoutes);
app.use("/api/blood", bloodRoutes);
app.use("/api/providers", providerRoutes);

const PORT = process.env.PORT || 5000;

async function startServer() {
  await testConnection();

  app.listen(PORT, () => {
    console.log(`MediFind backend running on port ${PORT}`);
  });
}

startServer();
