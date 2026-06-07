"use client";

import { useActionState, useState } from "react";
import { loginAction } from "./actions";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(loginAction, {
    error: null as string | null,
  });

  const [isSignUp, setIsSignUp] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <main style={{ display: "flex", minHeight: "100vh", width: "100%", backgroundColor: "#000000", color: "#EDEDED" }}>
      
      {/* Left Column — Branding */}
      <div style={{
        flex: "0 0 50%",
        width: "50%",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "48px",
        overflow: "hidden",
        borderRight: "1px solid rgba(255,255,255,0.08)",
      }}
        className="login-left-panel"
      >
        {/* Background gradient */}
        <div style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(135deg, #111111 0%, #000000 50%, #0a0a0a 100%)",
        }} />

        {/* Subtle glow orbs */}
        <div style={{
          position: "absolute",
          top: "20%",
          left: "-10%",
          width: "500px",
          height: "500px",
          background: "radial-gradient(circle, rgba(237,237,237,0.03) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />
        <div style={{
          position: "absolute",
          bottom: "10%",
          right: "-10%",
          width: "400px",
          height: "400px",
          background: "radial-gradient(circle, rgba(161,161,170,0.04) 0%, transparent 70%)",
          borderRadius: "50%",
        }} />

        {/* Content */}
        <div style={{ position: "relative", zIndex: 10, maxWidth: "480px" }}>
          {/* Logo */}
          <div style={{
            width: "48px",
            height: "48px",
            borderRadius: "10px",
            background: "rgba(237,237,237,0.06)",
            border: "1px solid rgba(237,237,237,0.12)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            marginBottom: "32px",
          }}>
            <span className="material-symbols-outlined" style={{ color: "#EDEDED", fontSize: "24px" }}>
              stream
            </span>
          </div>

          <h2 style={{
            fontSize: "36px",
            fontWeight: 700,
            lineHeight: 1.2,
            letterSpacing: "-0.03em",
            marginBottom: "20px",
            color: "#FFFFFF",
          }}>
            Welcome to the<br />
            VibeStream Admin<br />
            Console.
          </h2>

          <p style={{ color: "#888888", fontSize: "15px", lineHeight: 1.7, maxWidth: "380px" }}>
            High-fidelity audio management, powered by intelligent syndication and enterprise-grade infrastructure.
          </p>

          {/* Stats row */}
          <div style={{
            display: "flex",
            gap: "32px",
            marginTop: "48px",
            paddingTop: "48px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
          }}>
            {[
              { label: "Feeds Managed", value: "RSS+" },
              { label: "Uptime", value: "99.9%" },
              { label: "Platform", value: "Cloud" },
            ].map((stat) => (
              <div key={stat.label}>
                <div style={{ fontSize: "18px", fontWeight: 600, color: "#EDEDED" }}>{stat.value}</div>
                <div style={{ fontSize: "11px", color: "#555555", textTransform: "uppercase", letterSpacing: "0.08em", marginTop: "4px" }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column — Auth Form */}
      <div style={{
        flex: "0 0 50%",
        width: "50%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "48px",
        position: "relative",
      }}>
        <div style={{ width: "100%", maxWidth: "400px" }}>

          {/* Header */}
          <div style={{ marginBottom: "40px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "24px" }}>
              <span className="material-symbols-outlined" style={{ color: "#EDEDED", fontSize: "22px" }}>
                graphic_eq
              </span>
              <span style={{ fontWeight: 600, fontSize: "15px", color: "#EDEDED" }}>VibeStream</span>
            </div>
            <h1 style={{ fontSize: "24px", fontWeight: 600, letterSpacing: "-0.02em", color: "#FFFFFF", marginBottom: "8px" }}>
              {isSignUp ? "Create Admin Account" : "Sign In"}
            </h1>
            <p style={{ color: "#666666", fontSize: "14px" }}>
              {isSignUp
                ? "Register a new administrator account."
                : "Enter your credentials to access the admin panel."}
            </p>
          </div>

          {/* Form */}
          <form action={formAction} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <input type="hidden" name="type" value={isSignUp ? "signup" : "login"} />

            {/* Email */}
            <div>
              <label style={{
                display: "block",
                fontSize: "11px",
                fontWeight: 600,
                letterSpacing: "0.06em",
                textTransform: "uppercase",
                color: "#666666",
                marginBottom: "8px",
              }}>
                Email Address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="admin@vibestream.io"
                required
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  background: "#111111",
                  border: "1px solid #2a2a2a",
                  borderRadius: "8px",
                  color: "#EDEDED",
                  fontSize: "14px",
                  outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.15s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "#444444")}
                onBlur={(e) => (e.target.style.borderColor = "#2a2a2a")}
              />
            </div>

            {/* Password */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                <label style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  color: "#666666",
                }}>
                  Password
                </label>
                {!isSignUp && (
                  <button type="button" style={{ fontSize: "12px", color: "#888888", background: "none", border: "none", cursor: "pointer" }}>
                    Forgot password?
                  </button>
                )}
              </div>
              <div style={{ position: "relative" }}>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={isSignUp ? "Min. 8 characters" : "••••••••••••"}
                  required
                  style={{
                    width: "100%",
                    padding: "10px 40px 10px 14px",
                    background: "#111111",
                    border: "1px solid #2a2a2a",
                    borderRadius: "8px",
                    color: "#EDEDED",
                    fontSize: "14px",
                    outline: "none",
                    boxSizing: "border-box",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={(e) => (e.target.style.borderColor = "#444444")}
                  onBlur={(e) => (e.target.style.borderColor = "#2a2a2a")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#555555",
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                    {showPassword ? "visibility_off" : "visibility"}
                  </span>
                </button>
              </div>
            </div>

            {/* Error / Success message */}
            {state?.error && (
              <div style={{
                background: state.error.includes("Account created") ? "rgba(34,197,94,0.08)" : "rgba(239,68,68,0.08)",
                border: `1px solid ${state.error.includes("Account created") ? "rgba(34,197,94,0.2)" : "rgba(239,68,68,0.2)"}`,
                borderRadius: "8px",
                padding: "12px 16px",
                fontSize: "13px",
                color: state.error.includes("Account created") ? "#4ade80" : "#f87171",
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
              }}>
                <span className="material-symbols-outlined" style={{ fontSize: "16px", marginTop: "1px", flexShrink: 0 }}>
                  {state.error.includes("Account created") ? "check_circle" : "error"}
                </span>
                {state.error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={pending}
              style={{
                width: "100%",
                padding: "11px",
                marginTop: "4px",
                background: pending ? "#333333" : "#EDEDED",
                color: "#000000",
                border: "none",
                borderRadius: "8px",
                fontWeight: 600,
                fontSize: "14px",
                cursor: pending ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "background 0.15s",
              }}
              onMouseEnter={(e) => { if (!pending) (e.target as HTMLButtonElement).style.background = "#d4d4d4"; }}
              onMouseLeave={(e) => { if (!pending) (e.target as HTMLButtonElement).style.background = "#EDEDED"; }}
            >
              {pending ? (
                <span className="material-symbols-outlined" style={{ fontSize: "18px", animation: "spin 1s linear infinite" }}>
                  progress_activity
                </span>
              ) : (
                <>
                  <span>{isSignUp ? "Create Account" : "Sign In"}</span>
                  <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>arrow_forward</span>
                </>
              )}
            </button>
          </form>

          {/* Toggle */}
          <div style={{ marginTop: "28px", textAlign: "center" }}>
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              style={{
                fontSize: "13px",
                color: "#555555",
                background: "none",
                border: "none",
                cursor: "pointer",
              }}
            >
              {isSignUp ? (
                <>Already have an account?{" "}<span style={{ color: "#EDEDED", fontWeight: 500 }}>Sign in</span></>
              ) : (
                <>Don&apos;t have an account?{" "}<span style={{ color: "#EDEDED", fontWeight: 500 }}>Create one</span></>
              )}
            </button>
          </div>
        </div>

        {/* Footer status */}
        <div style={{
          position: "absolute",
          bottom: "24px",
          right: "32px",
          textAlign: "right",
          fontFamily: "monospace",
          fontSize: "9px",
          letterSpacing: "0.08em",
          textTransform: "uppercase",
          color: "#333333",
          lineHeight: 1.8,
        }}>
          <div>ENC: AES-256-GCM</div>
          <div>STATUS: {isSignUp ? "REG_MODE" : "AUTH_READY"}</div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .login-left-panel { display: flex !important; }
        @media (max-width: 768px) {
          .login-left-panel { display: none !important; }
          main > div:last-of-type { flex: 1 1 100% !important; width: 100% !important; }
        }
      `}</style>
    </main>
  );
}
