import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import pool from "../db.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, role } = req.body;
    if (!email || !password) return res.status(400).json({ error: "email & password required" });

    const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
    if (exists.rows.length) return res.status(409).json({ error: "user already exists" });

    const hashed = await bcrypt.hash(password, 10);
    const roleNorm = role === "doctor" ? "doctor" : "patient";
    const q = `
      INSERT INTO users (full_name, email, password, role)
      VALUES ($1, $2, $3, $4)
      RETURNING id, full_name, email, role
    `
    const { rows } = await pool.query(q, [full_name || null, email, hashed, roleNorm]);

    if (roleNorm === "doctor") {
      await pool.query(
        `INSERT INTO doctors (full_name,specialty,phone)
         VALUES ($1,$2,$3)
        `,
        [full_name || null, 'Dentistry','1234456678']
      );
    }

    res.status(201).json({ success: true, user: rows[0] });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ error: "server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "email & password required" });
    }

    const q = "SELECT id, full_name, email, password ,role FROM users WHERE email=$1 LIMIT 1";
    const { rows } = await pool.query(q, [email]);
    if (!rows.length) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const user = rows[0];
    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      return res.status(401).json({ error: "invalid credentials" });
    }

    const token = jwt.sign(
      { id: user.id, email: user.email },
      process.env.JWT_SECRET || "dev_secret",
      { expiresIn: "1h" }
    );

    return res.json({
      success: true,
      token,
      user: { id: user.id, full_name: user.full_name, email: user.email,role:user.role }
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ error: "server error" });
  }
});


export default router;