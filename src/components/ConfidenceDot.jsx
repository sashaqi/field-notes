import React from "react";

export default function ConfidenceDot({ level }) {
  const color = level === "high" ? "#5F7A63" : level === "medium" ? "#A8823D" : "#9A9280";
  return (
    <span
      title={`confidence: ${level}`}
      style={{
        display: "inline-block",
        width: 7,
        height: 7,
        borderRadius: "50%",
        background: color,
        marginRight: 6,
      }}
    />
  );
}
