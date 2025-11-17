import express from "express";
import con from "../utils/db.js"; // PostgreSQL client

const router = express.Router();

// ===============================
// Home Page - Show All Available Properties
// ===============================
router.get("/", async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE p.availability = true
      GROUP BY p.property_id
      ORDER BY p.created_at DESC
    `;
    const result = await con.query(sql);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

// ===============================
// Get Property by ID (public view)
// ===============================
// Get Property by ID (public view)
router.get("/property/:id", async (req, res) => {
  try {
    const sql = `
      SELECT 
        p.property_id,
        p.landlord_id,
        p.title,
        p.description,
        p.address,
        p.city,
        p.price_per_month,
        p.property_type,
        p.latitude,
        p.longitude,
        p.availability,
        array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi 
        ON p.property_id = pi.property_id
      WHERE p.property_id = $1
      GROUP BY p.property_id
    `;

    const result = await con.query(sql, [req.params.id]);

    if (result.rows.length === 0) {
      return res.json({ Status: false, Error: "Property not found" });
    }

    res.json({ Status: true, Result: result.rows[0] }); // send single object
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});


// ===============================
// Get Properties by Type (optional)
// ===============================
router.get("/type/:type", async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE p.property_type=$1 AND p.availability = true
      GROUP BY p.property_id
      ORDER BY p.created_at DESC
    `;
    const result = await con.query(sql, [req.params.type]);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

export { router as homeRouter };
