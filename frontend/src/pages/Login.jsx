import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import bgHero from "../assets/bg3.jpg"; // hero background

export default function Login({ setUser }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("tenant"); // default role
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      // Match backend routes
      const url =
        role === "landlord"
          ? "http://localhost:3000/landlord/landlordlogin"
          : "http://localhost:3000/tenant/tenantlogin";

      const res = await axios.post(
        url,
        { email, password },
        { withCredentials: true } // allow cookies
      );

      // Assume backend returns something like:
      // { loginStatus: true, token: "...", tenant_id: 3, email: "pavani@example.com" }
      if (res.data.loginStatus) {
        const id = res.data.tenant_id || res.data.landlord_id || res.data.id;
        const token = res.data.token;
        // Prefer backend's email if sent; otherwise use the entered email
        const returnedEmail = res.data.email || email;

        const userObj = {
          token,
          role,
          id,
          email: returnedEmail,
        };

        // Persist user both as single object and as older separate keys (compatibility)
        localStorage.setItem("user", JSON.stringify(userObj));
        if (token) localStorage.setItem("token", token);
        if (id) localStorage.setItem("userId", id);
        if (role) localStorage.setItem("role", role);
        if (returnedEmail) localStorage.setItem("email", returnedEmail);
        // also keep tenant_id for tenant routes compatibility
        if (role === "tenant" && id) localStorage.setItem("tenant_id", id);

        // update parent state (so Navbar & other components update immediately)
        if (typeof setUser === "function") setUser(userObj);

        navigate("/"); // redirect after login
      } else {
        setError(res.data.Error || "Login failed");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again later.");
    }
  };

  return (
    <div
      className="d-flex justify-content-center align-items-center vh-100"
      style={{
        backgroundImage: `url(${bgHero})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        position: "relative",
      }}
    >
      {/* Overlay */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
          backgroundColor: "rgba(0,0,0,0.5)",
          zIndex: 1,
        }}
      ></div>

      {/* Glass Card */}
      <div
        className="card p-5 rounded-4 shadow-lg"
        style={{
          backdropFilter: "blur(15px)",
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.3)",
          width: "100%",
          maxWidth: "400px",
          zIndex: 2,
        }}
      >
        <h2 className="text-center text-white mb-4 fw-bold">Login</h2>

        {error && <p className="text-danger text-center">{error}</p>}

        <form onSubmit={handleLogin} className="needs-validation" noValidate>
          <div className="mb-3">
            <label className="form-label text-white">Email</label>
            <input
              type="email"
              className="form-control bg-transparent text-white border-white"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{ "::placeholder": { color: "white" } }}
            />
          </div>

          <div className="mb-3">
            <label className="form-label text-white">Password</label>
            <input
              type="password"
              className="form-control bg-transparent text-white border-white"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{ "::placeholder": { color: "white" } }}
            />
          </div>

          <div className="mb-4">
            <label className="form-label text-white">Login as</label>
            <select
              className="form-select bg-transparent text-dark border-white"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="tenant">Tenant</option>
              <option value="landlord">Landlord</option>
            </select>
          </div>

          <button type="submit" className="btn btn-primary w-100 mb-3">
            Login
          </button>
        </form>

        <p className="text-center text-white">
          Don't have an account?{" "}
          <span
            className="text-info cursor-pointer"
            onClick={() => navigate("/register")}
          >
            Register
          </span>
        </p>
      </div>
    </div>
  );
}
