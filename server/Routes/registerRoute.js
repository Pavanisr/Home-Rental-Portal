import express from "express";
import con from "../utils/db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

/* =============================================
 🔐 Register User (Landlord or Tenant)
============================================= */
router.post("/", async (req, res) => {
  const { full_name, email, password, phone, user_type } = req.body;

  if (!["tenant", "landlord"].includes(user_type)) {
    return res.json({ Status: false, Error: "Invalid user type" });
  }

  try {
    const checkSql = "SELECT * FROM users WHERE email = $1";
    const existing = await con.query(checkSql, [email]);
    if (existing.rows.length > 0)
      return res.json({ Status: false, Error: "Email already registered" });

    const hash = await bcrypt.hash(password, 10);
    const insertSql = `
      INSERT INTO users (full_name, email, password, phone, user_type)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING user_id
    `;
    const result = await con.query(insertSql, [
      full_name,
      email,
      hash,
      phone,
      user_type,
    ]);

    const token = jwt.sign(
      { role: user_type, email, id: result.rows[0].user_id },
      "jwt_secret_key",
      { expiresIn: "1d" }
    );

    res.json({
      Status: true,
      Message: "Registration successful",
      id: result.rows[0].user_id,
      token,
    });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* =============================================
 🔑 Login (Landlord or Tenant)
============================================= */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const sql = "SELECT * FROM users WHERE email = $1";
    const result = await con.query(sql, [email]);

    if (result.rows.length === 0)
      return res.json({ Status: false, Error: "Email not found" });

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid)
      return res.json({ Status: false, Error: "Incorrect password" });

    const token = jwt.sign(
      { role: user.user_type, email: user.email, id: user.user_id },
      "jwt_secret_key",
      { expiresIn: "1d" }
    );

    res.json({
      Status: true,
      Message: "Login successful",
      token,
      id: user.user_id,
      role: user.user_type,
    });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

export { router as registerRouter };
