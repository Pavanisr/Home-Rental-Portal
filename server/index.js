import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

import { landlordRouter } from "./Routes/landloardRoute.js";
import { tenantRouter } from "./Routes/tenantRoute.js";
import { registerRouter } from "./Routes/registerRoute.js";
import { homeRouter } from "./Routes/homeRoute.js";

const app = express();

/* ===============================
   🌐 Middleware Setup
================================ */
app.use(
  cors({
    origin: ["http://localhost:5173"], // your frontend URL
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use(express.static("Public"));
// Serve static files from Public folder

/* ===============================
   🔐 JWT Verify Middleware
================================ */
const verifyUser = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.json({ Status: false, Error: "Not authenticated" });
  }

  const token = authHeader.split(" ")[1];
  jwt.verify(token, "jwt_secret_key", (err, decoded) => {
    if (err) return res.json({ Status: false, Error: "Invalid or expired token" });

    req.user = { id: decoded.id, role: decoded.role };
    next();
  });
};

/* ===============================
   📝 Public Routes
================================ */
app.use("/register", registerRouter);
app.use("/home", homeRouter);

app.use("/tenant", tenantRouter);   // tenantRouter includes /tenantlogin
app.use("/landlord", landlordRouter); // landlordRouter includes /landlordlogin

/* ===============================
   🔒 Protected Routes
================================ */
// Only allow landlords to access landlord routes
app.use("/landlord", verifyUser, (req, res, next) => {
  if (req.user.role !== "landlord") {
    return res.json({ Status: false, Error: "Unauthorized: Landlord access only" });
  }
  next();
}, landlordRouter);

// Only allow tenants to access tenant routes
app.use("/tenant", verifyUser, (req, res, next) => {
  if (req.user.role !== "tenant") {
    return res.json({ Status: false, Error: "Unauthorized: Tenant access only" });
  }
  next();
}, tenantRouter);

/* ===============================
   ✅ Test Endpoint
================================ */
app.get("/verify", verifyUser, (req, res) => {
  res.json({
    Status: true,
    Message: "JWT verified successfully",
    Role: req.user.role,
    ID: req.user.id,
  });
});

/* ===============================
   🚀 Server Start
================================ */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
