import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./supabaseClient";
import { TAGS } from "./constants";
import IndexCard from "./components/IndexCard.jsx";
import DigestCard from "./components/DigestCard.jsx";
import Stamp from "./components/Stamp.jsx";

async function extractInsight(text) {
  const res = await fetch("/api/extract", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error("extract failed");
  return res.json();
}

async function analyzeDeck(cards) {
  const payload = cards.slice(0, 30).map((c) => ({
    id: c.id,
    observation: c.observation,
    insight: c.insight,
    tags: c.tags,
    mechanism: c.mechanism,
  }));
  const res = await fetch("/api/digest", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cards: payload }),
  });
  if (!res.ok) throw new Error("digest failed");
  return res.json();
}

export default function App({ session }) {
  const userId = session.user.id;
  const [cards, setCards] = useState([]);
  const [digests, setDigests] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [digestBusy, setDigestBusy] = useState(false);
  const [error, setError] = useState(null);
  const [digestError, setDigestError] = useState(null);
  const [filter, setFilter] = useState(null);
  const [expandedId, setExpandedId] = useState(null);
  const [justAdded, setJustAdded] = useState(null);
  const cardRefs = useRef({});

  useEffect(() => {
    (async () => {
      const [{ data: cardRows }, { data: digestRows }] = await Promise.all([
        supabase.from("cards").select("*").order("created_at", { ascending: false }),
        supabase.from("digests").select("*").order("created_at", { ascending: false }),
      ]);
      setCards(cardRows || []);
      setDigests(digestRows || []);
      setLoaded(true);
    })();
  }, []);

  const jumpToCard = (id) => {
    setFilter(null);
    setExpandedId(id);
    setTimeout(() => {
      cardRefs.current[id]?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 50);
  };

  const handleSubmit = async () => {
    if (!input.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const result = await extractInsight(input.trim());
      const row = {
        user_id: userId,
        date: new Date().toLocaleDateString(undefined, {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        raw: input.trim(),
        observation: result.observation,
        insight: result.insight,
        tags: result.tags,
        mechanism: result.mechanism,
        confidence: result.confidence,
        reflection_prompt: result.reflection_prompt,
      };
      const { data, error: dbError } = await supabase
        .from("cards")
        .insert(row)
        .select()
        .single();
      if (dbError) throw dbError;
      setCards((prev) => [data, ...prev]);
      setJustAdded(data.id);
      setInput("");
    } catch (e) {
      console.error(e);
      setError("Couldn't distill that one — try rephrasing the contrast a bit more plainly.");
    } finally {
      setBusy(false);
    }
  };

  const handleDigest = async () => {
    if (cards.length < 3 || digestBusy) return;
    setDigestBusy(true);
    setDigestError(null);
    try {
      const result = await analyzeDeck(cards);
      const rows = (result.patterns || []).map((p) => ({
        user_id: userId,
        date: new Date().toLocaleDateString(undefined, {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
        summary: p.summary,
        supporting_ids: p.supporting_ids,
        tags: p.tags,
      }));
      if (rows.length === 0) {
        setDigestError("No clean cross-card pattern yet — file a few more cards and try again.");
        return;
      }
      const { data, error: dbError } = await supabase.from("digests").insert(rows).select();
      if (dbError) throw dbError;
      setDigests((prev) => [...data, ...prev]);
    } catch (e) {
      console.error(e);
      setDigestError("Couldn't run the digest this time — try again in a moment.");
    } finally {
      setDigestBusy(false);
    }
  };

  const visibleCards = filter ? cards.filter((c) => c.tags.includes(filter)) : cards;

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#2B2E28",
        backgroundImage:
          "radial-gradient(circle at 20% 10%, rgba(168,130,61,0.06), transparent 40%), radial-gradient(circle at 80% 80%, rgba(95,122,99,0.07), transparent 45%)",
        padding: "36px 24px 60px",
        fontFamily: "'Lora', serif",
      }}
    >
      <div style={{ maxWidth: 640, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: -10 }}>
          <button
            onClick={() => supabase.auth.signOut()}
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 10,
              color: "#8FA391",
              background: "transparent",
              border: "none",
              cursor: "pointer",
              letterSpacing: "0.05em",
            }}
          >
            sign out
          </button>
        </div>

        <div style={{ textAlign: "center", marginBottom: 30 }}>
          <div
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              letterSpacing: "0.35em",
              color: "#A8823D",
              marginBottom: 6,
            }}
          >
            DRAWER NO. 1
          </div>
          <h1
            style={{
              fontFamily: "'Lora', serif",
              fontWeight: 600,
              fontStyle: "italic",
              fontSize: 34,
              color: "#F1ECDD",
              margin: 0,
            }}
          >
            Field Notes
          </h1>
          <p
            style={{
              fontFamily: "'Space Mono', monospace",
              fontSize: 11,
              color: "#8FA391",
              marginTop: 8,
            }}
          >
            catalog what happened → file the principle
          </p>
        </div>

        {/* input card */}
        <div
          style={{
            background: "rgba(241,236,221,0.06)",
            border: "1.5px dashed #5F7A63",
            borderRadius: 4,
            padding: 18,
            marginBottom: 28,
          }}
        >
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="e.g. I can play games for hours without getting distracted, but I can't study for more than 20 minutes..."
            rows={3}
            style={{
              width: "100%",
              background: "transparent",
              border: "none",
              outline: "none",
              resize: "vertical",
              color: "#F1ECDD",
              fontFamily: "'Lora', serif",
              fontSize: 14.5,
              lineHeight: 1.5,
            }}
          />
          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
            <button
              onClick={handleSubmit}
              disabled={busy || !input.trim()}
              style={{
                fontFamily: "'Space Mono', monospace",
                fontSize: 11.5,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "#2B2E28",
                background: busy || !input.trim() ? "#8FA391" : "#F1ECDD",
                border: "none",
                borderRadius: 3,
                padding: "9px 16px",
                cursor: busy || !input.trim() ? "default" : "pointer",
              }}
            >
              {busy ? "Distilling…" : "Distill Insight →"}
            </button>
          </div>
          {error && (
            <p style={{ color: "#D98A6E", fontSize: 12, marginTop: 8, fontFamily: "'Space Mono', monospace" }}>
              {error}
            </p>
          )}
        </div>

        {justAdded && cards[0] && cards[0].id === justAdded && (
          <div style={{ marginBottom: 26 }} ref={(el) => (cardRefs.current[cards[0].id] = el)}>
            <IndexCard card={cards[0]} expanded={true} onToggle={() => {}} allCards={cards} onJump={jumpToCard} />
          </div>
        )}

        {/* digest controls */}
        {cards.length > 0 && (
          <div style={{ marginBottom: 24 }}>
            <div style={{ display: "flex", justifyContent: "center", marginBottom: digests.length ? 16 : 0 }}>
              <button
                onClick={handleDigest}
                disabled={cards.length < 3 || digestBusy}
                style={{
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: cards.length < 3 ? "#5F6A5D" : "#A8823D",
                  background: "transparent",
                  border: `1.5px solid ${cards.length < 3 ? "#4A5147" : "#A8823D"}`,
                  borderRadius: 3,
                  padding: "8px 14px",
                  cursor: cards.length < 3 || digestBusy ? "default" : "pointer",
                }}
                title={cards.length < 3 ? "File at least 3 cards first" : undefined}
              >
                {digestBusy ? "Reading the drawer…" : "Run Weekly Digest"}
              </button>
            </div>
            {digestError && (
              <p style={{ textAlign: "center", color: "#D98A6E", fontSize: 12, fontFamily: "'Space Mono', monospace" }}>
                {digestError}
              </p>
            )}
            <div style={{ display: "grid", gap: 14 }}>
              {digests.map((d) => (
                <DigestCard key={d.id} digest={d} cards={cards} onJump={jumpToCard} />
              ))}
            </div>
          </div>
        )}

        {/* filter row */}
        {cards.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {TAGS.filter((t) => cards.some((c) => c.tags.includes(t))).map((t) => (
              <Stamp key={t} tag={t} active={filter === t} onClick={() => setFilter(filter === t ? null : t)} />
            ))}
          </div>
        )}

        {loaded && cards.length === 0 && (
          <p
            style={{
              textAlign: "center",
              color: "#8FA391",
              fontFamily: "'Space Mono', monospace",
              fontSize: 12,
              marginTop: 20,
            }}
          >
            no cards filed yet — the drawer is empty
          </p>
        )}

        <div style={{ display: "grid", gap: 16 }}>
          {visibleCards
            .filter((c) => c.id !== justAdded)
            .map((c) => (
              <div key={c.id} ref={(el) => (cardRefs.current[c.id] = el)}>
                <IndexCard
                  card={c}
                  expanded={expandedId === c.id}
                  onToggle={() => setExpandedId(expandedId === c.id ? null : c.id)}
                  allCards={cards}
                  onJump={jumpToCard}
                />
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
