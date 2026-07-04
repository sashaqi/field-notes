import React from "react";
import ConfidenceDot from "./ConfidenceDot.jsx";

export default function IndexCard({ card, expanded, onToggle, allCards = [], onJump }) {
  const linked = allCards.filter(
    (c) =>
      c.id !== card.id &&
      c.mechanism &&
      card.mechanism &&
      c.mechanism.toLowerCase() === card.mechanism.toLowerCase()
  );

  return (
    <div
      onClick={onToggle}
      style={{
        position: "relative",
        background: "#F1ECDD",
        border: "1px solid #C9BFA0",
        borderRadius: 2,
        padding: "20px 22px 18px 34px",
        boxShadow: "0 6px 14px rgba(0,0,0,0.25)",
        cursor: "pointer",
        backgroundImage: "repeating-linear-gradient(#F1ECDD 0px, #F1ECDD 27px, #DCD3B8 28px)",
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 12,
          top: 18,
          width: 14,
          height: 14,
          borderRadius: "50%",
          background: "#2B2E28",
          boxShadow: "inset 0 1px 2px rgba(0,0,0,0.6)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 9,
          top: 15,
          width: 20,
          height: 20,
          borderRadius: "50%",
          border: "2px solid #A8823D",
        }}
      />

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 10 }}>
        <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 10.5, color: "#8A8064", letterSpacing: "0.05em" }}>
          {card.date}
        </span>
        <span style={{ display: "flex", alignItems: "center" }}>
          <ConfidenceDot level={card.confidence} />
          <span style={{ fontFamily: "'Space Mono', monospace", fontSize: 9.5, color: "#8A8064" }}>
            {card.confidence}
          </span>
        </span>
      </div>

      <p style={{ fontFamily: "'Lora', serif", fontSize: 12.5, color: "#5B5142", margin: "0 0 12px 0", lineHeight: 1.5 }}>
        {card.observation}
      </p>

      <p
        style={{
          fontFamily: "'Lora', serif",
          fontStyle: "italic",
          fontWeight: 600,
          fontSize: 18,
          color: "#2A2620",
          margin: "0 0 14px 0",
          lineHeight: 1.35,
        }}
      >
        "{card.insight}"
      </p>

      {card.mechanism && (
        <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 10, color: "#A8823D", marginBottom: 10, letterSpacing: "0.03em" }}>
          mechanism: {card.mechanism}
          {linked.length > 0 && <span style={{ color: "#5F7A63" }}> · linked to {linked.length}</span>}
        </div>
      )}

      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: expanded ? 12 : 0 }}>
        {card.tags.map((t) => (
          <span
            key={t}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              color: "#7A3B2E",
              border: "1.5px solid #7A3B2E",
              borderRadius: 3,
              padding: "2px 7px",
              transform: "rotate(-2deg)",
              display: "inline-block",
            }}
          >
            {t}
          </span>
        ))}
      </div>

      {expanded && (
        <div style={{ borderTop: "1px dashed #C9BFA0", paddingTop: 10, marginTop: 2 }}>
          <p style={{ fontFamily: "'Space Mono', monospace", fontSize: 10.5, color: "#5F7A63", lineHeight: 1.6, margin: "0 0 10px 0" }}>
            → {card.reflection_prompt}
          </p>
          {linked.length > 0 && (
            <div>
              <div style={{ fontFamily: "'Space Mono', monospace", fontSize: 9.5, color: "#8A8064", marginBottom: 5, letterSpacing: "0.05em" }}>
                SAME MECHANISM ELSEWHERE:
              </div>
              {linked.map((l) => (
                <div
                  key={l.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    onJump && onJump(l.id);
                  }}
                  style={{
                    fontFamily: "'Lora', serif",
                    fontStyle: "italic",
                    fontSize: 12,
                    color: "#5B5142",
                    cursor: "pointer",
                    padding: "3px 0",
                    borderBottom: "1px dotted #C9BFA0",
                  }}
                >
                  "{l.insight}" — {l.date}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
