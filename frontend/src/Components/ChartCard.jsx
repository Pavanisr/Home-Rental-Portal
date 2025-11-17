import React from "react";

export default function ChartCard({ title, children }) {
  return (
    <div className="card shadow-sm border-0 mt-3" style={{ borderRadius: 12 }}>
      <div className="card-body">
        <h6 className="fw-semibold">{title}</h6>
        <div>{children}</div>
      </div>
    </div>
  );
}
