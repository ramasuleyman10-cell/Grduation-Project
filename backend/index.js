import "dotenv/config";
import express from "express";
import cors from "cors";
import pool from "./db.js";
import authRoutes from "./routes/auth.js";
import apptRoutes from "./routes/appointments.js";

const app = express();

app.use(cors());                                
app.use(express.json());

app.use("/api", authRoutes);
app.use("/api/appointments", apptRoutes);

app.get("/", (_req, res) => res.send("API is running"));
app.get("/api/health", (_req, res) => res.json({ ok: true }));

async function initTables() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS doctors (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      specialty TEXT,
      email TEXT UNIQUE,
      created_at TIMESTAMP DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS patients (
      id SERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      email TEXT UNIQUE,
      date_of_birth DATE,
      address TEXT,
      allergies TEXT,
      medical_history TEXT,
      insurance_provider TEXT,
      emergency_contact_name TEXT,
      emergency_contact_phone TEXT,

      created_at TIMESTAMP DEFAULT now()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS appointments (
      id SERIAL PRIMARY KEY,
      doctor_id INT REFERENCES doctors(id) ON DELETE CASCADE,
      patient_name TEXT NOT NULL,
      phone TEXT,
      date DATE NOT NULL,
      time TEXT NOT NULL,
      notes TEXT,
      created_at TIMESTAMP DEFAULT now(),
      UNIQUE(doctor_id, date, time)
    );
  `);
}
app.get("/api/doctors", async (_req, res) => {
  try {
    const { rows } = await pool.query("SELECT * FROM doctors ORDER BY id ASC");
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Failed to fetch doctors" });
  }
});
app.get("/api/doctor/:id/slots", async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    const { rows } = await pool.query(
      "SELECT time FROM appointments WHERE doctor_id = $1 AND date = $2",
      [id, date]
    );
    res.json(rows.map((r) => r.time));
  } catch {
    res.status(500).json({ error: "Failed to fetch slots" });
  }
});
app.get("/api/doctor/:id/appointments", async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `SELECT patient_name, date, time, notes
       FROM appointments
       WHERE doctor_id = $1
       ORDER BY date, time`,
      [id]
    );
    res.json(rows);
  } catch {
    res.status(500).json({ error: "Failed to fetch appointments" });
  }
});

initTables()
  .then(() => console.log("Tables ready"))
  .catch((err) => console.error(" Table init error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));