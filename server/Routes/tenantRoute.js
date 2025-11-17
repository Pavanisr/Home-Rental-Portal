import express from "express";
import con from "../utils/db.js"; // PostgreSQL client (pg Pool)
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

/* ======================================================
   🧩 Middleware — Verify JWT
====================================================== */
const verifyToken = (req, res, next) => {
  const token = req.cookies.token || req.headers["authorization"]?.split(" ")[1];

  if (!token) return res.json({ Status: false, Error: "Not authenticated" });

  jwt.verify(token, "jwt_secret_key", (err, decoded) => {
    if (err) return res.json({ Status: false, Error: "Invalid or expired token" });
    req.user = decoded; // contains { role, email, id }
    next();
  });
};

/* ======================================================
   🔐 Tenant Login
====================================================== */
router.post("/tenantlogin", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.json({ loginStatus: false, Error: "Email and password required" });

    const sql = "SELECT * FROM users WHERE email=$1 AND user_type='tenant'";
    const result = await con.query(sql, [email]);
    if (result.rows.length === 0)
      return res.json({ loginStatus: false, Error: "Email not found" });

    const tenant = result.rows[0];
    const match = await bcrypt.compare(password, tenant.password);
    if (!match) return res.json({ loginStatus: false, Error: "Incorrect password" });

    const token = jwt.sign(
      { role: "tenant", email: tenant.email, id: tenant.user_id },
      "jwt_secret_key",
      { expiresIn: "1d" }
    );
    console.log(
  `🟢 Tenant Logged In: ${tenant.email} | ID: ${tenant.user_id} | Token: ${token} | Time: ${new Date().toLocaleString()}`
);


    res.cookie("token", token, { httpOnly: true });
    res.json({ loginStatus: true, tenant_id: tenant.user_id, token });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   🏡 See All Available Properties
====================================================== */
router.get("/properties", verifyToken, async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE p.availability = true
      GROUP BY p.property_id
    `;
    const result = await con.query(sql);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   🏘️ See Properties by Type
====================================================== */
router.get("/properties/type/:type", verifyToken, async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE p.property_type=$1 AND p.availability = true
      GROUP BY p.property_id
    `;
    const result = await con.query(sql, [req.params.type]);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   🏠 See Property by ID
====================================================== */
router.get("/property/:id", verifyToken, async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM property p
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE p.property_id=$1
      GROUP BY p.property_id
    `;
    const result = await con.query(sql, [req.params.id]);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});
router.get("/profile/:tenant_id", verifyToken, async (req, res) => {
  try {
    const tenantId = req.params.tenant_id;

    // User
    const userRes = await con.query(
      "SELECT user_id, full_name, email, phone FROM users WHERE user_id=$1",
      [tenantId]
    );
    const user = userRes.rows[0];

    // Totals
    const bookingsRes = await con.query(
      "SELECT COUNT(*) AS total_bookings FROM booking WHERE tenant_id=$1",
      [tenantId]
    );
    const totalBookings = parseInt(bookingsRes.rows[0].total_bookings);

    const reviewsRes = await con.query(
      "SELECT COUNT(*) AS total_reviews FROM reviews WHERE tenant_id=$1",
      [tenantId]
    );
    const totalReviews = parseInt(reviewsRes.rows[0].total_reviews);

    const favRes = await con.query(
      "SELECT COUNT(*) AS total_favorites FROM favorites WHERE tenant_id=$1",
      [tenantId]
    );
    const totalFavorites = parseInt(favRes.rows[0].total_favorites);

    // ⭐ Review Rating Distribution (IMPORTANT FIX)
    const ratingDistRes = await con.query(
      `SELECT rating, COUNT(*) AS count
       FROM reviews
       WHERE tenant_id=$1
       GROUP BY rating
       ORDER BY rating`,
      [tenantId]
    );

    // Trends (existing)
    const bookingsDaily = (
      await con.query(
        `SELECT to_char(start_date, 'YYYY-MM-DD') AS date, COUNT(*) AS total
         FROM booking
         WHERE tenant_id=$1
         GROUP BY date
         ORDER BY date`,
        [tenantId]
      )
    ).rows;

    const favoritesDaily = (
      await con.query(
        `SELECT to_char(created_at, 'YYYY-MM-DD') AS date, COUNT(*) AS total
         FROM favorites
         WHERE tenant_id=$1
         GROUP BY date
         ORDER BY date`,
        [tenantId]
      )
    ).rows;

    res.json({
      Status: true,
      User: user,
      TotalBookings: totalBookings,
      TotalFavorites: totalFavorites,
      TotalReviews: totalReviews,

      BookingsTrend: {
        daily: bookingsDaily,
      },

      FavoritesTrend: {
        daily: favoritesDaily,
      },

      // ⭐ Important for Pie Chart
      ReviewRatingDist: ratingDistRes.rows,
    });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   📅 Booking Property
====================================================== */
router.post("/book_property", verifyToken, async (req, res) => {
  try {
    const { tenant_id, property_id, start_date, end_date } = req.body;
    const sql = `
      INSERT INTO booking (tenant_id, property_id, start_date, end_date)
      VALUES ($1,$2,$3,$4) RETURNING booking_id
    `;
    const result = await con.query(sql, [tenant_id, property_id, start_date, end_date]);
    res.json({ Status: true, Message: "Booking requested", booking_id: result.rows[0].booking_id });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   ❌ Cancel Booking
====================================================== */
router.put("/cancel_booking/:id", verifyToken, async (req, res) => {
  try {
    const sql = "UPDATE booking SET status='cancelled' WHERE booking_id=$1";
    await con.query(sql, [req.params.id]);
    res.json({ Status: true, Message: "Booking cancelled" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   📊 See Booking Status
====================================================== */
router.get("/booking_status/:tenant_id", verifyToken, async (req, res) => {
  try {
    const sql = `
      SELECT b.*, p.title, p.address, p.city, array_agg(pi.image_url) AS images
      FROM booking b
      JOIN property p ON b.property_id = p.property_id
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE b.tenant_id=$1
      GROUP BY b.booking_id, p.property_id
    `;
    const result = await con.query(sql, [req.params.tenant_id]);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   ❤️ Add Favorite Property
====================================================== */
router.post("/favorite", verifyToken, async (req, res) => {
  try {
    const { tenant_id, property_id } = req.body;
    await con.query("INSERT INTO favorites (tenant_id, property_id) VALUES ($1,$2)", [tenant_id, property_id]);
    res.json({ Status: true, Message: "Added to favorites" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   💔 Remove Favorite Property
====================================================== */
router.delete("/favorite/:tenant_id/:property_id", verifyToken, async (req, res) => {
  try {
    await con.query("DELETE FROM favorites WHERE tenant_id=$1 AND property_id=$2", [req.params.tenant_id, req.params.property_id]);
    res.json({ Status: true, Message: "Removed from favorites" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   ⭐ See Favorite List
====================================================== */
router.get("/favorites/:tenant_id", verifyToken, async (req, res) => {
  try {
    const sql = `
      SELECT p.*, array_agg(pi.image_url) AS images
      FROM favorites f
      JOIN property p ON f.property_id = p.property_id
      LEFT JOIN property_images pi ON p.property_id = pi.property_id
      WHERE f.tenant_id=$1
      GROUP BY p.property_id
    `;
    const result = await con.query(sql, [req.params.tenant_id]);
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   📝 Add Review
====================================================== */
router.post("/review", verifyToken, async (req, res) => {
  try {
    const { tenant_id, property_id, rating, comment } = req.body;
    const sql = `
      INSERT INTO reviews (tenant_id, property_id, rating, comment)
      VALUES ($1,$2,$3,$4)
    `;
    await con.query(sql, [tenant_id, property_id, rating, comment]);
    res.json({ Status: true, Message: "Review added" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   ✏️ Edit Review
====================================================== */
router.put("/review/:id", verifyToken, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    await con.query("UPDATE reviews SET rating=$1, comment=$2 WHERE review_id=$3", [rating, comment, req.params.id]);
    res.json({ Status: true, Message: "Review updated" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   🗑️ Delete Review
====================================================== */
router.delete("/review/:id", verifyToken, async (req, res) => {
  try {
    await con.query("DELETE FROM reviews WHERE review_id=$1", [req.params.id]);
    res.json({ Status: true, Message: "Review deleted" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});
/* ======================================================
   📌 Get Reviews by Property ID
====================================================== */
router.get("/reviews/:property_id", verifyToken, async (req, res) => {
  try {
    const property_id = req.params.property_id;

    const sql = `
     SELECT r.*, u.full_name AS tenant_name
FROM reviews r
JOIN users u ON r.tenant_id = u.user_id
WHERE r.property_id = $1
ORDER BY r.review_id DESC

    `;

    const result = await con.query(sql, [property_id]);

    res.json({
      Status: true,
      Reviews: result.rows,
    });

  } catch (err) {
    res.json({
      Status: false,
      Error: err.message,
    });
  }
});

/* ======================================================
   🔗 Share Property
====================================================== */
router.get("/share_property/:id", verifyToken, (req, res) => {
  const propertyLink = `https://yourwebsite.com/property/${req.params.id}`;
  res.json({ Status: true, Message: "Property shareable link generated", Link: propertyLink });
});

/* ======================================================
   🚪 Logout
====================================================== */
router.get("/logout", verifyToken, (req, res) => {
  res.clearCookie("token");
  res.json({ Status: true, Message: "Logged out successfully" });
});

export { router as tenantRouter };
