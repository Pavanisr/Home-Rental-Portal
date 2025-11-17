import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import bgHero from "../assets/bg3.jpg"; // hero background

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    phone: "",
    user_type: "tenant",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (!form.full_name || !form.email || !form.password || !form.phone) {
      setError("Please fill in all fields.");
      setLoading(false);
      return;
    }

    try {
      const res = await axios.post("http://localhost:3000/register", form);

      if (res.data.Status) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("user_id", res.data.id);
        localStorage.setItem("role", form.user_type);

        alert("Registration successful!");
        navigate("/");
      } else {
        setError(res.data.Error || "Registration failed.");
      }
    } catch (err) {
      console.error(err);
      setError("Server error. Please try again.");
    } finally {
      setLoading(false);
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

      <div className="card p-5 rounded-4 shadow-lg"
           style={{
             backdropFilter: "blur(15px)",
             background: "rgba(255,255,255,0.1)",
             border: "1px solid rgba(255,255,255,0.3)",
             width: "100%",
             maxWidth: "400px",
             zIndex: 2,
           }}
      >
        <h2 className="text-center text-white mb-4 fw-bold">Register</h2>

        {error && <p className="text-danger text-center">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="text"
              name="full_name"
              placeholder="Full Name"
              value={form.full_name}
              onChange={handleChange}
              style={{ "::placeholder": { color: "white" } }}
              className="form-control bg-transparent text-white border-white mb-2"
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={form.email}
              onChange={handleChange}
              className="form-control bg-transparent text-white border-white mb-2"
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={form.password}
              onChange={handleChange}
              className="form-control bg-transparent text-white border-white mb-2"
              required
            />
            <input
              type="text"
              name="phone"
              placeholder="Phone"
              value={form.phone}
              onChange={handleChange}
              className="form-control bg-transparent text-white border-white mb-2"
              required
            />
          </div>

          <div className="mb-4 d-flex gap-3 text-white">
            <label>
              <input
                type="radio"
                name="user_type"
                value="tenant"
                checked={form.user_type === "tenant"}
                onChange={handleChange}
              /> Tenant
            </label>
            <label>
              <input
                type="radio"
                name="user_type"
                value="landlord"
                checked={form.user_type === "landlord"}
                onChange={handleChange}
              /> Landlord
            </label>
          </div>

          <button type="submit" className="btn btn-primary w-100 mb-3">
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-center text-white">
          Already have an account?{" "}
          <span
            className="text-info cursor-pointer"
            onClick={() => navigate("/login")}
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
}
