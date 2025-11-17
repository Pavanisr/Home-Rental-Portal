import express from "express";
import con from "../utils/db.js"; // PostgreSQL client
import bcrypt from "bcrypt";
import multer from "multer";
import path from "path";
import jwt from "jsonwebtoken"; // ✅ Added for authentication

const router = express.Router();

/* ===============================
   🖼️ Multer Setup (Image Upload)
================================ */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "Public/Images"),
  filename: (req, file, cb) =>
    cb(null, file.fieldname + "_" + Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

/* ===============================
   🔐 JWT Verification Middleware
================================ */
const verifyLandlordToken = (req, res, next) => {
  const token =
    req.cookies.token || req.headers.authorization?.split(" ")[1];

  if (!token)
    return res.status(401).json({ Status: false, Error: "Not authenticated" });

  try {
    const decoded = jwt.verify(token, "jwt_secret_key");

    if (decoded.role !== "landlord") {
      return res.status(403).json({ Status: false, Error: "Access denied" });
    }

    req.landlord = decoded;
    next();
  } catch (err) {
    res.status(401).json({ Status: false, Error: "Invalid token" });
  }
};

/* ===============================
   🔐 Landlord Login
================================ */
router.post("/landlordlogin", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.json({ loginStatus: false, Error: "Email and password required" });

  try {
    const result = await con.query(`SELECT * FROM users WHERE email ILIKE $1`, [email]);

    if (result.rows.length === 0)
      return res.json({ loginStatus: false, Error: "Wrong email or password" });

    const user = result.rows[0];
    if (user.user_type.trim().toLowerCase() !== "landlord") {
      return res.json({ loginStatus: false, Error: "Unauthorized role" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ loginStatus: false, Error: "Wrong password" });

    // ✅ Generate JWT Token
    const token = jwt.sign(
      { role: "landlord", email: user.email, id: user.user_id },
      "jwt_secret_key",
      { expiresIn: "1d" }
    );

    res.cookie("token", token, { httpOnly: true, sameSite: "Lax" });
    res.json({ loginStatus: true, landlord_id: user.user_id, token });
  } catch (err) {
    res.json({ loginStatus: false, Error: err.message });
  }
});
/* ======================================================
   👤 Get Landlord Profile & Stats
====================================================== */
router.get("/profile/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const landlordId = req.params.landlord_id;

    // User data
    const userResult = await con.query(
      "SELECT user_id, full_name, email, phone FROM users WHERE user_id=$1 AND user_type='landlord'",
      [landlordId]
    );
    if (userResult.rows.length === 0)
      return res.json({ Status: false, Error: "Landlord not found" });
    const user = userResult.rows[0];

    // Total bookings (all properties)
    const bookingsResult = await con.query(
      `SELECT COUNT(b.booking_id) AS total_bookings
       FROM booking b
       JOIN property p ON b.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );

    // Total favorites (all properties)
    const favoritesResult = await con.query(
      `SELECT COUNT(f.tenant_id) AS total_favorites
       FROM favorites f
       JOIN property p ON f.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );

    // Total reviews (all properties)
    const reviewsResult = await con.query(
      `SELECT COUNT(r.review_id) AS total_reviews, AVG(r.rating) AS avg_rating
       FROM reviews r
       JOIN property p ON r.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );

    res.json({
  Status: true,
  Landlord: user,
  TotalBookings: parseInt(bookingsResult.rows[0].total_bookings),
  TotalFavorites: parseInt(favoritesResult.rows[0].total_favorites),
  TotalReviews: parseInt(reviewsResult.rows[0].total_reviews),
  AvgRating: parseFloat(reviewsResult.rows[0].avg_rating) || 0,
  Reviews: [], // 👈 add empty array to prevent frontend errors
});

  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});
/* ======================================================
   👤 Get Landlord Profile & Stats for Dashboard
====================================================== */
router.get("/dashboard/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const landlordId = req.params.landlord_id;

    // 1️⃣ Get landlord info
    const userResult = await con.query(
      "SELECT user_id, full_name, email, phone FROM users WHERE user_id=$1 AND user_type='landlord'",
      [landlordId]
    );
    if (userResult.rows.length === 0)
      return res.json({ Status: false, Error: "Landlord not found" });
    const user = userResult.rows[0];

    // 2️⃣ Total properties
    const propertiesResult = await con.query(
      "SELECT COUNT(*) AS total_properties FROM property WHERE landlord_id=$1",
      [landlordId]
    );
    const totalProperties = parseInt(propertiesResult.rows[0].total_properties);

    // 3️⃣ Total bookings
    const bookingsResult = await con.query(
      `SELECT COUNT(b.booking_id) AS total_bookings
       FROM booking b
       JOIN property p ON b.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );
    const totalBookings = parseInt(bookingsResult.rows[0].total_bookings);

    // 4️⃣ Total favorites
    const favoritesResult = await con.query(
      `SELECT COUNT(f.tenant_id) AS total_favorites
       FROM favorites f
       JOIN property p ON f.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );
    const totalFavorites = parseInt(favoritesResult.rows[0].total_favorites);

    // 5️⃣ Total reviews + avg rating
    const reviewsResult = await con.query(
      `SELECT COUNT(r.review_id) AS total_reviews, AVG(r.rating) AS avg_rating
       FROM reviews r
       JOIN property p ON r.property_id = p.property_id
       WHERE p.landlord_id=$1`,
      [landlordId]
    );
    const totalReviews = parseInt(reviewsResult.rows[0].total_reviews);
    const avgRating = parseFloat(reviewsResult.rows[0].avg_rating) || 0;

    // 6️⃣ Reviews distribution (pie chart)
    const ratingDistResult = await con.query(
      `SELECT r.rating, COUNT(*) AS count
       FROM reviews r
       JOIN property p ON r.property_id = p.property_id
       WHERE p.landlord_id=$1
       GROUP BY r.rating
       ORDER BY r.rating`,
      [landlordId]
    );

    // 7️⃣ Booking trends (daily, weekly, monthly)
    const bookingsDaily = (
      await con.query(
        `SELECT to_char(b.start_date, 'YYYY-MM-DD') AS date, COUNT(*) AS total
         FROM booking b
         JOIN property p ON b.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY date
         ORDER BY date`,
        [landlordId]
      )
    ).rows;

    const bookingsWeekly = (
      await con.query(
        `SELECT to_char(date_trunc('week', b.start_date), 'IYYY-IW') AS week, COUNT(*) AS total
         FROM booking b
         JOIN property p ON b.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY week
         ORDER BY week`,
        [landlordId]
      )
    ).rows;

    const bookingsMonthly = (
      await con.query(
        `SELECT to_char(date_trunc('month', b.start_date), 'YYYY-MM') AS month, COUNT(*) AS total
         FROM booking b
         JOIN property p ON b.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY month
         ORDER BY month`,
        [landlordId]
      )
    ).rows;

    // 8️⃣ Favorites trends (daily, weekly, monthly)
    const favoritesDaily = (
      await con.query(
        `SELECT to_char(date_trunc('day', f.created_at), 'YYYY-MM-DD') AS date, COUNT(*) AS total
         FROM favorites f
         JOIN property p ON f.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY date
         ORDER BY date`,
        [landlordId]
      )
    ).rows;

    const favoritesWeekly = (
      await con.query(
        `SELECT to_char(date_trunc('week', f.created_at), 'IYYY-IW') AS week, COUNT(*) AS total
         FROM favorites f
         JOIN property p ON f.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY week
         ORDER BY week`,
        [landlordId]
      )
    ).rows;

    const favoritesMonthly = (
      await con.query(
        `SELECT to_char(date_trunc('month', f.created_at), 'YYYY-MM') AS month, COUNT(*) AS total
         FROM favorites f
         JOIN property p ON f.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY month
         ORDER BY month`,
        [landlordId]
      )
    ).rows;

    // 9️⃣ Bookings by property type (bar chart)
    const bookingsByType = (
      await con.query(
        `SELECT p.property_type, COUNT(b.booking_id) AS total
         FROM booking b
         JOIN property p ON b.property_id = p.property_id
         WHERE p.landlord_id=$1
         GROUP BY p.property_type
         ORDER BY p.property_type`,
        [landlordId]
      )
    ).rows;

    res.json({
      Status: true,
      Landlord: user,
      TotalProperties: totalProperties,
      TotalBookings: totalBookings,
      TotalFavorites: totalFavorites,
      TotalReviews: totalReviews,
      AvgRating: avgRating,

      ReviewRatingDist: ratingDistResult.rows,

      BookingsTrend: { daily: bookingsDaily, weekly: bookingsWeekly, monthly: bookingsMonthly },
      FavoritesTrend: { daily: favoritesDaily, weekly: favoritesWeekly, monthly: favoritesMonthly },

      BookingsByType: bookingsByType,
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   📊 Booking & Favorite Stats Per Property
====================================================== */
router.get("/property_stats/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const landlordId = req.params.landlord_id;

    const sql = `
      SELECT p.property_id, p.title,
             COUNT(DISTINCT b.booking_id) AS total_bookings,
             COUNT(DISTINCT f.tenant_id) AS total_favorites,
             COUNT(DISTINCT r.review_id) AS total_reviews,
             COALESCE(AVG(r.rating), 0) AS avg_rating
      FROM property p
      LEFT JOIN booking b ON p.property_id = b.property_id
      LEFT JOIN favorites f ON p.property_id = f.property_id
      LEFT JOIN reviews r ON p.property_id = r.property_id
      WHERE p.landlord_id = $1
      GROUP BY p.property_id
      ORDER BY p.property_id
    `;

    const result = await con.query(sql, [landlordId]);
    res.json({ Status: true, PropertyStats: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   📋 Get All Bookings for Landlord Properties
====================================================== */
router.get("/bookings/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const landlordId = req.params.landlord_id;

    const sql = `
      SELECT b.booking_id, b.tenant_id, b.property_id, b.start_date, b.end_date, b.status,
             p.title AS property_title, u.name AS tenant_name
      FROM booking b
      JOIN property p ON b.property_id = p.property_id
      JOIN users u ON b.tenant_id = u.user_id
      WHERE p.landlord_id=$1
      ORDER BY b.booking_id DESC
    `;
    const result = await con.query(sql, [landlordId]);
    res.json({ Status: true, Bookings: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ======================================================
   ⭐ Reviews Per Property
====================================================== */
router.get("/reviews/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const landlordId = req.params.landlord_id;

    const sql = `
      SELECT p.property_id, p.title AS property_title,
             COUNT(r.review_id) AS review_count,
             COALESCE(AVG(r.rating),0) AS avg_rating,
             json_agg(json_build_object('tenant_name', u.name, 'rating', r.rating, 'comment', r.comment)) AS reviews
      FROM property p
      LEFT JOIN reviews r ON p.property_id = r.property_id
      LEFT JOIN users u ON r.tenant_id = u.user_id
      WHERE p.landlord_id=$1
      GROUP BY p.property_id
      ORDER BY p.property_id
    `;

    const result = await con.query(sql, [landlordId]);
    res.json({ Status: true, PropertyReviews: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});


/* ===============================
   🏠 Add New Property
================================ */
router.post("/add_property", verifyLandlordToken, upload.array("images", 5), async (req, res) => {
  try {
    const {
      landlord_id,
      title,
      description,
      address,
      city,
      price_per_month,
      property_type,
      latitude,
      longitude
    } = req.body;

    const allowedTypes = ["apartment", "house", "annex", "room"];
    let type = property_type?.toString().trim().toLowerCase() || "";
    if (!allowedTypes.includes(type)) {
      return res.json({
        Status: false,
        Error: `Invalid property_type. Allowed: ${allowedTypes.join(", ")}`
      });
    }

    const result = await con.query(
      `INSERT INTO property
        (landlord_id, title, description, address, city, price_per_month, property_type, latitude, longitude)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING property_id`,
      [landlord_id, title, description, address, city, price_per_month, type, latitude, longitude]
    );

    const property_id = result.rows[0].property_id;

    if (req.files?.length > 0) {
      const values = req.files.flatMap((f) => [property_id, f.filename]);
      const placeholders = req.files.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(",");
      await con.query(`INSERT INTO property_images (property_id, image_url) VALUES ${placeholders}`, values);
    }

    res.json({ Status: true, Message: "Property added successfully", property_id });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   ✏️ Edit Property
================================ */
router.put("/edit_property/:id", verifyLandlordToken, upload.array("images", 5), async (req, res) => {
  try {
    const property_id = req.params.id;
    const {
      title, description, address, city, price_per_month, property_type, latitude, longitude
    } = req.body;

    const allowedTypes = ["apartment", "house", "annex", "room"];
    let type = property_type?.toString().trim().toLowerCase() || "";
    if (!allowedTypes.includes(type)) {
      return res.json({ Status: false, Error: `Invalid property_type` });
    }

    await con.query(
      `UPDATE property 
       SET title=$1, description=$2, address=$3, city=$4, price_per_month=$5, 
           property_type=$6, latitude=$7, longitude=$8
       WHERE property_id=$9`,
      [title, description, address, city, price_per_month, type, latitude, longitude, property_id]
    );

    if (req.files?.length > 0) {
      const values = req.files.flatMap((f) => [property_id, f.filename]);
      const placeholders = req.files.map((_, i) => `($${i * 2 + 1}, $${i * 2 + 2})`).join(",");
      await con.query(`INSERT INTO property_images (property_id, image_url) VALUES ${placeholders}`, values);
    }

    res.json({ Status: true, Message: "Property updated successfully" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   🗑️ Delete Property
================================ */
router.delete("/delete_property/:id", verifyLandlordToken, async (req, res) => {
  try {
    await con.query("DELETE FROM property WHERE property_id=$1", [req.params.id]);
    res.json({ Status: true, Message: "Property deleted successfully" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   📋 Get Landlord’s Properties
================================ */
router.get("/my_properties/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const result = await con.query(
      `SELECT p.*, array_agg(pi.image_url) AS images
       FROM property p
       LEFT JOIN property_images pi ON p.property_id = pi.property_id
       WHERE p.landlord_id=$1
       GROUP BY p.property_id`,
      [req.params.landlord_id]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   🔍 Get Property by Type
================================ */
router.get("/property_by_type/:type", async (req, res) => {
  try {
    const result = await con.query(
      `SELECT p.*, array_agg(pi.image_url) AS images
       FROM property p
       LEFT JOIN property_images pi ON p.property_id = pi.property_id
       WHERE p.property_type=$1
       GROUP BY p.property_id`,
      [req.params.type]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   🏡 Get Property by ID
================================ */
router.get("/property/:id", async (req, res) => {
  try {
    const result = await con.query(
      `SELECT p.*, array_agg(pi.image_url) AS images
       FROM property p
       LEFT JOIN property_images pi ON p.property_id = pi.property_id
       WHERE p.property_id=$1
       GROUP BY p.property_id`,
      [req.params.id]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   📅 Booking Request Count
================================ */
router.get("/booking_request_count/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const result = await con.query(
      `SELECT COUNT(*) AS request_count
       FROM booking b
       JOIN property p ON b.property_id = p.property_id
       WHERE p.landlord_id=$1 AND b.status='pending'`,
      [req.params.landlord_id]
    );
    res.json({ Status: true, Result: result.rows[0] });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   🔄 Update Booking Status
================================ */
router.put("/update_booking_status/:booking_id", verifyLandlordToken, async (req, res) => {
  try {
    const { status } = req.body;
    await con.query("UPDATE booking SET status=$1 WHERE booking_id=$2", [status, req.params.booking_id]);
    res.json({ Status: true, Message: "Booking status updated" });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   ⭐ View Reviews
================================ */
router.get("/reviews/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const result = await con.query(
      `SELECT r.*, p.title AS property_title, u.full_name AS tenant_name
       FROM reviews r
       JOIN property p ON r.property_id = p.property_id
       JOIN users u ON r.tenant_id = u.user_id
       WHERE p.landlord_id=$1`,
      [req.params.landlord_id]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   📊 Booking Count per Property
================================ */
router.get("/booking_request_count_per_property/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const result = await con.query(
      `SELECT p.property_id, p.title, COUNT(b.booking_id) AS request_count
       FROM property p
       LEFT JOIN booking b 
         ON p.property_id = b.property_id AND b.status='pending'
       WHERE p.landlord_id=$1
       GROUP BY p.property_id
       ORDER BY p.property_id`,
      [req.params.landlord_id]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   📦 View All Booking Requests
================================ */
router.get("/booking_requests/:landlord_id", verifyLandlordToken, async (req, res) => {
  try {
    const result = await con.query(
      `SELECT b.booking_id, b.tenant_id, b.property_id, b.start_date, b.end_date, b.status,
              p.title AS property_title, u.full_name AS tenant_name
       FROM booking b
       JOIN property p ON b.property_id = p.property_id
       JOIN users u ON b.tenant_id = u.user_id
       WHERE p.landlord_id=$1
       ORDER BY p.property_id, b.booking_id`,
      [req.params.landlord_id]
    );
    res.json({ Status: true, Result: result.rows });
  } catch (err) {
    res.json({ Status: false, Error: err.message });
  }
});

/* ===============================
   💬 Placeholder Chat
================================ */
router.post("/chat_with_tenant", verifyLandlordToken, (req, res) => {
  res.json({ Status: true, Message: "Chat feature under development" });
});

/* ===============================
   🔗 Share Property
================================ */
router.get("/share_property/:id", (req, res) => {
  const propertyLink = `https://yourwebsite.com/property/${req.params.id}`;
  res.json({ Status: true, Link: propertyLink });
});

/* ===============================
   🚪 Logout
================================ */
router.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ Status: true, Message: "Logged out successfully" });
});

export { router as landlordRouter };
