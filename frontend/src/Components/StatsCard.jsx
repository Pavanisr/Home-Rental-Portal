import React from "react";

export default function StatsCard({ title, count, icon, bgColor }) {
  return (
    <div className="card shadow-sm border-0" style={{ borderRadius: "12px" }}>
      <div className="card-body d-flex align-items-center gap-3">
        <div
          className="rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: 50, height: 50, backgroundColor: bgColor, color: "#fff" }}
        >
          {icon}
        </div>
        <div>
          <h6 className="mb-0 text-muted">{title}</h6>
          <h4 className="mb-0 fw-bold">{count}</h4>
        </div>
      </div>
    </div>
  );
}
