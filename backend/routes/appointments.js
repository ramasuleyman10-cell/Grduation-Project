import express from "express";
import pool from "../db.js";

const router = express.Router();

router.get("/", async (_req, res) => {
  try {
    const { rows } = await pool.query(
      "SELECT * FROM appointments ORDER BY date, time" 

  
    );
    res.json(rows);
  } catch (err) {
    console.error("get all appts error:", err);
    res.status(500).json({ error: "server error" });
  }
});
router.get("/doctor/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const q = `
      SELECT id, patient_name, date, time, status, notes
      FROM appointments
      WHERE doctor_id = $1
      ORDER BY date, time
    `;
    const { rows } = await pool.query(q, [id]);
    res.json(rows);
  } catch (err) {
    console.error("doctor appointments error:", err);
    res.status(500).json({ error: "server error" });
  }
});
router.get("/doctor-id/:fullName", async (req, res) => {
try {
  console.log("HIT route with param:", req.params.fullName);
const fullName = decodeURIComponent(req.params.fullName).trim();

console.log("Searching doctor for full name:", fullName);

const result = await pool.query(
`
SELECT id 
FROM doctors 
WHERE LOWER(TRIM(full_name)) = LOWER(TRIM($1))
`,
[fullName]
);
if (result.rows.length === 0) {
console.log("No doctor found for:", fullName);
return res.status(404).json({ error: "Doctor not found" });
}
console.log(" Found doctor:", result.rows[0]);
res.json({ doctor_id: result.rows[0].id });
} catch (error) {
console.error("Error fetching doctor_id:", error);
res.status(500).json({ error: "Internal server error" });
}
});
router.get("/doctor/:id/slots", async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;
    if (!id || !date)
      return res.status(400).json({ error: "missing doctor id or date" });

    const q = `
      SELECT time
      FROM appointments
      WHERE doctor_id = $1 AND date = $2
      ORDER BY time
    `;
    const { rows } = await pool.query(q, [id, date]);
    res.json(rows.map(r => String(r.time).slice(0, 5)));
  } catch (err) {
    console.error("doctor slots error:", err);
    res.status(500).json({ error: "server error" });
  }
});
router.post("/", async (req, res) => {
  try {
    const {
      patient_name, doctor_id, date, time, notes, 
      email, date_of_birth, address, allergies, medical_history,
      insurance_provider, emergency_contact_name, emergency_contact_phone
    } = req.body;
    console.log(req.body)

    if (!patient_name || !doctor_id || !date || !time) {
      return res.status(400).json({ error: "missing required fields" });
    }

    const conflict = await pool.query(
      "SELECT 1 FROM appointments WHERE doctor_id=$1 AND date=$2 AND time=$3 LIMIT 1",
      [doctor_id, date, time]
    );
    if (conflict.rows.length) {
      return res.status(409).json({ error: "slot already booked" });
    }

    await pool.query(
    `
       INSERT INTO patients (
       full_name, email, date_of_birth, address, allergies, medical_history,
         insurance_provider, emergency_contact_name, emergency_contact_phone
      )
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       ON CONFLICT (full_name) DO UPDATE SET
       email = COALESCE(EXCLUDED.email, patients.email),
       date_of_birth = COALESCE(EXCLUDED.date_of_birth, patients.date_of_birth),
       address = COALESCE(EXCLUDED.address, patients.address),
      allergies = COALESCE(EXCLUDED.allergies, patients.allergies),
      medical_history = COALESCE(EXCLUDED.medical_history, patients.medical_history),
      insurance_provider = COALESCE(EXCLUDED.insurance_provider, patients.insurance_provider),
     emergency_contact_name = COALESCE(EXCLUDED.emergency_contact_name, patients.emergency_contact_name),
         emergency_contact_phone = COALESCE(EXCLUDED.emergency_contact_phone, patients.emergency_contact_phone)
       ;
       `,
    [
       patient_name,
        email || null,
       date_of_birth || null,
     address || null,
       allergies || null,
       medical_history || null,
        insurance_provider || null,
        emergency_contact_name || null,
        emergency_contact_phone || null,
    ]
     );
    const { rows } = await pool.query(
       `INSERT INTO appointments (patient_name, doctor_id, date, time, status, notes )
      VALUES ($1, $2, $3, $4, 'pending', $5)
      RETURNING *;
      `,
      [patient_name, doctor_id, date, time, notes || null,]
    );

    res.status(201).json(rows[0]);
  } catch (err) {
    console.error("create appointment error:", err);
    res.status(500).json({ error: "server error" });
  }
});
router.get("/patient/by-name/:name", async (req, res) => {
  try {
    const { name } = req.params;
    const { rows } = await pool.query(
      "SELECT * FROM patients WHERE full_name ILIKE $1 LIMIT 1",
      [`%${name}%`]
    );

    if (!rows.length)
      return res.status(404).json({ error: "Patient not found" });

    res.json(rows[0]);
  } catch (err) {
    console.error("fetch patient error:", err);
    res.status(500).json({ error: "server error" });
  }
});

export default router;