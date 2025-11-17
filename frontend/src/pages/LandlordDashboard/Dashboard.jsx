import React, { useState, useEffect } from "react";
import LandlordSidebar from "./Sidebar";
import DashboardHome from "./DashboardHome";

export default function LandlordDashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [user, setUser] = useState({ id: null, token: null, full_name: "Landlord" });

  // 🔥 Load landlord from localStorage (or any auth storage)
  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) {
      setUser({
        id: storedUser.id,
        token: storedUser.token,
        full_name: storedUser.full_name || "Landlord",
      });
    }
  }, []);

  return (
    <div className="d-flex pt-xxl-5">
      {/* Sidebar */}
      <LandlordSidebar
        collapsed={sidebarCollapsed}
        toggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

      {/* Main content */}
      <div
        className="flex-grow-1 min-vh-100 bg-light p-4"
        style={{
          transition: "all 0.3s ease",
          background: "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)",
        }}
      >
        {/* Mobile sidebar toggle */}
        <button
          className="btn btn-outline-primary d-lg-none mb-3"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
        >
          {sidebarCollapsed ? "Open Menu" : "Close Menu"}
        </button>

        {/* Dashboard content */}
        <DashboardHome user={user} />
      </div>
    </div>
  );
}
