import React from "react";

export default function Stamp({ tag, onClick, active }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontFamily: "'Space Mono', monospace",
        fontSize: 10.5,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: active ? "#F1ECDD" : "#7A3B2E",
        background: active ? "#7A3B2E" : "transparent",
        border: "1.5px solid #7A3B2E",
        borderRadius: 3,
        padding: "3px 8px",
        cursor: "pointer",
        transform: "rotate(-2deg)",
        transition: "all 0.15s ease",
        whiteSpace: "nowrap",
      }}
    >
      {tag}
    </button>
  );
}
