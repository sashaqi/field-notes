import React, { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import App from "./App.jsx";

const shellStyle = {
  minHeight: "100vh",
  background: "#2B2E28",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  fontFamily: "'Lora', serif",
  padding: 24,
};

const panelStyle = {
  width: "100%",
  maxWidth: 360,
  background: "rgba(241,236,221,0.06)",
  border: "1.5px dashed #5F7A63",
  borderRadius: 4,
  padding: 28,
  textAlign: "center",
};

export default function AuthGate() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const sendLink = async (e) => {
    e.preventDefault();
    setError(null);
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: window.location.origin },
    });
    setSending(false);
    if (error) setError(error.message);
    else setSent(true);
  };

  if (loading) return <div style={shellStyle} />;

  if (!session) {
    return (
      <div style={shellStyle}>
        <div style={panelStyle}>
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
              fontSize: 28,
              color: "#F1ECDD",
              margin: "0 0 18px 0",
            }}
          >
            Field Notes
          </h1>

          {sent ? (
            <p style={{ color: "#8FA391", fontFamily: "'Space Mono', monospace", fontSize: 12 }}>
              Check {email} for a sign-in link.
            </p>
          ) : (
            <form onSubmit={sendLink}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  width: "100%",
                  background: "transparent",
                  border: "1px solid #C9BFA0",
                  borderRadius: 3,
                  padding: "10px 12px",
                  color: "#F1ECDD",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 13,
                  marginBottom: 12,
                  outline: "none",
                }}
              />
              <button
                type="submit"
                disabled={sending}
                style={{
                  width: "100%",
                  fontFamily: "'Space Mono', monospace",
                  fontSize: 11.5,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#2B2E28",
                  background: sending ? "#8FA391" : "#F1ECDD",
                  border: "none",
                  borderRadius: 3,
                  padding: "10px 16px",
                  cursor: sending ? "default" : "pointer",
                }}
              >
                {sending ? "Sending…" : "Send magic link"}
              </button>
              {error && (
                <p style={{ color: "#D98A6E", fontSize: 12, marginTop: 10, fontFamily: "'Space Mono', monospace" }}>
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    );
  }

  return <App session={session} />;
}
