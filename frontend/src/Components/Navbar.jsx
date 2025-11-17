import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserCircle, FaChevronRight, FaCog, FaSignOutAlt } from "react-icons/fa";
import logo from "../assets/logo.png";

export default function Navbar({ user, setUser }) {
  const navigate = useNavigate();
  const [isScrolled, setIsScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Persist login state from localStorage
  useEffect(() => {
    if (!user) {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          setUser(JSON.parse(storedUser));
        } catch {
          const token = localStorage.getItem("token");
          const role = localStorage.getItem("role");
          const userId = localStorage.getItem("userId") || localStorage.getItem("tenant_id");
          const email = localStorage.getItem("email");
          if (token || userId) setUser({ token, role, id: userId, email });
        }
      }
    }
  }, []);

  // Navbar scroll effect
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const logout = () => {
    localStorage.clear();
    setUser(null);
    navigate("/");
  };

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  const handleDropdownClick = (path) => {
    setDropdownOpen(false);
    navigate(path);
  };

  return (
    <nav
      className="navbar navbar-expand-lg fixed-top py-3 shadow-sm"
      style={{
        background: isScrolled ? "rgba(255, 255, 255, 0.12)" : "#ffffff",
        backdropFilter: isScrolled ? "blur(12px)" : "none",
        transition: "all 0.3s ease",
      }}
    >
      <div className="container d-flex align-items-center justify-content-between">
        {/* Logo */}
        <div className="cursor-pointer" onClick={() => scrollToSection("home")}>
          <img src={logo} alt="Logo" style={{ height: "50px" }} />
        </div>

        <button className="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#navMenu">
          <span className="navbar-toggler-icon"></span>
        </button>

        <div id="navMenu" className="collapse navbar-collapse justify-content-end">
          <ul className="navbar-nav me-4 gap-3 fw-semibold">
            {["home", "about", "gallery", "contact"].map((id) => (
              <li className="nav-item" key={id}>
                <button className="nav-link btn btn-link p-0" onClick={() => scrollToSection(id)}>
                  {id.charAt(0).toUpperCase() + id.slice(1)}
                </button>
              </li>
            ))}
          </ul>

          {!user ? (
            <div className="d-flex gap-3">
              <button
                onClick={() => navigate("/login")}
                className="btn px-4"
                style={{ background: "#2a88edeb", color: "#fff" }}
              >
                Sign In
              </button>
              <button
                onClick={() => navigate("/register")}
                className="btn px-4"
                style={{ border: "1px solid #2a88edeb", background: "transparent", color: "#2a88edeb" }}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <div className="position-relative ms-3" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="d-flex align-items-center btn rounded-circle shadow-sm"
                style={{
                  background: "#2a88edeb",
                  color: "#fff",
                  width: "45px",
                  height: "45px",
                  justifyContent: "center",
                  fontSize: "1.1rem",
                  transition: "transform 0.2s, box-shadow 0.2s",
                }}
              >
                {user.email[0].toUpperCase()}
              </button>

              {dropdownOpen && (
                <div
                  className="position-absolute end-0 mt-2 p-2 rounded-3 shadow-lg"
                  style={{ background: "white", minWidth: "220px", zIndex: 1000, animation: "fadeSlide 0.2s ease forwards" }}
                >
                  {/* User Header */}
                  <div className="px-3 py-2 border-bottom mb-2">
                    <div className="d-flex align-items-center gap-2">
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center"
                        style={{ width: "35px", height: "35px", background: "#2a88edeb", color: "#fff", fontWeight: "600", fontSize: "1rem" }}
                      >
                        {user.email[0].toUpperCase()}
                      </div>
                      <div>
                        <div className="fw-semibold">{user.email.split("@")[0]}</div>
                        <small className="text-muted" style={{ fontSize: "0.75rem" }}>{user.role.toUpperCase()}</small>
                      </div>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <button className="dropdown-item d-flex align-items-center py-2" onClick={() => handleDropdownClick("/profile")}>
                    <FaUserCircle className="me-2" /> Profile
                  </button>
                  <button
                    className="dropdown-item d-flex align-items-center py-2"
                    onClick={() => handleDropdownClick(`/${user.role}_dashboard`)}
                  >
                    <FaChevronRight className="me-2" /> Dashboard
                  </button>
                  <button className="dropdown-item d-flex align-items-center py-2" onClick={() => handleDropdownClick("/settings")}>
                    <FaCog className="me-2" /> Settings
                  </button>
                  <div className="dropdown-divider my-1"></div>
                  <button className="dropdown-item d-flex align-items-center py-2 text-danger" onClick={logout}>
                    <FaSignOutAlt className="me-2" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <style>{`
        @keyframes fadeSlide {
          0% { opacity: 0; transform: translateY(-10px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </nav>
  );
}
