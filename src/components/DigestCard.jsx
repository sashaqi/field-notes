import React from "react";

export default function DigestCard({ digest, cards, onJump }) {
  return (
    <div
      style={{
        position: "relative",
        background: "#26302A",
        border: "1.5px solid #A8823D",
        borderRadius: 2,
        padding: "18px 20px",
        boxShadow: "0 6px 14px rgba(0,0,0,0.3)",
      }}
    >
      <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, letterSpacing: "0.2em", color: "#A8823D", marginBottom: 10 }}>
        META-PATTERN · {digest.date}
      </div>
      <p
        style={{
          fontFamily: "'Lora', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 16.5,
          color: "#F1ECDD",
          margin: "0 0 12px 0",
          lineHeight: 1.4,
        }}
      >
        {digest.summary}
      </p>
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
        {(digest.tags || []).map((t) => (
          <span
            key={t}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "#F1ECDD",
              border: "1.5px solid #A8823D",
              borderRadius: 3,
              padding: "2px 7px",
            }}
          >
            {t}
          </span>
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {(digest.supporting_ids || [])
          .map((id) => cards.find((c) => c.id === id))
          .filter(Boolean)
          .map((c) => (
            <span
              key={c.id}
              onClick={() => onJump && onJump(c.id)}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 9.5,
                color: "#8FA391",
                textDecoration: "underline dotted",
                cursor: "pointer",
              }}
            >
              {c.date}
            </span>
          ))}
      </div>
    </div>
  );
}
