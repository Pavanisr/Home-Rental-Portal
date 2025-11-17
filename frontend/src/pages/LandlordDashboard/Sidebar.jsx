import React from "react";
import { NavLink } from "react-router-dom";
import { FaHome, FaUser, FaBuilding, FaClipboardList } from "react-icons/fa";

export default function LandlordSidebar() {
  const links = [
    { name: "Dashboard", path: "/landlord_dashboard", icon: <FaHome /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
   { name: "My Properties", path: "/landlord/properties", icon: <FaBuilding /> },
    { name: "Bookings", path: "/landlord/bookings", icon: <FaClipboardList /> },
  ];

  return (
    <div className="d-flex flex-column p-3 pt-xxl-5 " style={{ width: "220px", minHeight: "100vh", background: "#f8f9fa" }}>
      <h5 className="mb-4">Landlord Dashboard</h5>
      <ul className="nav nav-pills flex-column gap-2">
        {links.map((link) => (
          <li className="nav-item" key={link.name}>
            <NavLink
              to={link.path}
              className="nav-link d-flex align-items-center gap-2"
              style={({ isActive }) => ({
                background: isActive ? "#2a88ed" : "transparent",
                color: isActive ? "#fff" : "#141414",
                borderRadius: 8,
              })}
            >
              {link.icon} {link.name}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
