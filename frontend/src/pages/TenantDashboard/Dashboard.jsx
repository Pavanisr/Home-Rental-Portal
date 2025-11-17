import React, { useState } from "react";
import TenantSidebar from "./Sidebar";
import DashboardHome from "./DashboardHome";

export default function Dashboard() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // 🔥 Load user from localStorage (same logic as Favorites)
  const storedUser = JSON.parse(localStorage.getItem("user"));

  const user = {
    id: storedUser?.id,
    token: storedUser?.token,
    full_name: storedUser?.full_name || "Tenant",
  };

  return (
    <div className="d-flex pt-xxl-5">
      <TenantSidebar
        collapsed={sidebarCollapsed}
        toggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />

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

        {/* 🔥 Pass correct user data */}
        <DashboardHome user={user} />
      </div>
    </div>
  );
}
