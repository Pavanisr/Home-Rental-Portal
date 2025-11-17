import React from "react";
import { NavLink } from "react-router-dom";
import { FaHome, FaUser, FaHeart, FaClipboardList } from "react-icons/fa";

export default function TenantSidebar({ user }) {
  const links = [
    { name: "Dashboard", path: "/tenant_dashboard", icon: <FaHome /> },
    { name: "Profile", path: "/profile", icon: <FaUser /> },
     { name: "Favorites", path: "/tenant/favorites", icon: <FaHeart /> },

    {
  name: "Bookings",
  path: user ? `/tenant/bookings/${user.id}` : "/tenant/bookings",
  icon: <FaClipboardList />,
}

  ];

  return (
    <div className="d-flex flex-column p-3 pt-5" style={{ width: "220px", minHeight: "100vh", background: "#f8f9fa" }}>
      <h5 className="mb-4">Tenant Dashboard</h5>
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
