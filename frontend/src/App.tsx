import { useState } from "react";
import { DonorPortal } from "./pages/DonorPortal";
import { AdminVerificationPanel } from "../admin-ui/AdminVerificationPanel";

export default function App() {
  const [view, setView] = useState<"donor" | "admin">("donor");
  const [language, setLanguage] = useState<"EN" | "OM" | "AM">("EN");
  const [isDarkMode, setIsDarkMode] = useState(false);

  const bgMain = isDarkMode ? "#0f172a" : "#f3f4f6";
  const textMain = isDarkMode ? "#f8fafc" : "#111827";

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        minHeight: "100vh",
        backgroundColor: bgMain,
        color: textMain,
      }}
    >
      {/* Top Navigation Bar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 50,
          backgroundColor: "#0f766e",
          color: "#ffffff",
          padding: "12px 24px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "12px",
          boxShadow: "0 2px 6px rgba(0, 0, 0, 0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <span style={{ fontSize: "1.2rem", fontWeight: 700 }}>
            🌙 Sadaqah Tracker
          </span>
          <span
            style={{
              fontSize: "0.7rem",
              backgroundColor: "rgba(255,255,255,0.2)",
              padding: "2px 8px",
              borderRadius: "12px",
              fontWeight: 600,
            }}
          >
            Group 4
          </span>
        </div>

        <div
          style={{
            display: "flex",
            backgroundColor: "rgba(0,0,0,0.15)",
            padding: "4px",
            borderRadius: "8px",
            gap: "4px",
          }}
        >
          <button
            onClick={() => setView("donor")}
            style={{
              background: view === "donor" ? "#ffffff" : "transparent",
              color: view === "donor" ? "#0f766e" : "#ffffff",
              border: "none",
              padding: "6px 14px",
              borderRadius: "6px",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Donor Portal
          </button>
          <button
            onClick={() => setView("admin")}
            style={{
              background: view === "admin" ? "#ffffff" : "transparent",
              color: view === "admin" ? "#0f766e" : "#ffffff",
              border: "none",
              padding: "6px 14px",
              borderRadius: "6px",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Admin Verification
          </button>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value as "EN" | "OM" | "AM")}
            style={{
              backgroundColor: "rgba(255,255,255,0.15)",
              color: "#ffffff",
              border: "none",
              padding: "6px 10px",
              borderRadius: "6px",
              fontSize: "0.85rem",
              cursor: "pointer",
            }}
          >
            <option value="EN" style={{ color: "#0f172a" }}>🌐 EN</option>
            <option value="OM" style={{ color: "#0f172a" }}>🌐 OM</option>
            <option value="AM" style={{ color: "#0f172a" }}>🌐 AM</option>
          </select>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              color: "#ffffff",
              padding: "6px 10px",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "0.9rem",
            }}
            title="Toggle Day/Night Mode"
          >
            {isDarkMode ? "🌙" : "☀️"}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main style={{ maxWidth: "1100px", margin: "24px auto", padding: "0 20px" }}>
        {/* Welcome Banner */}
        <div
          style={{
            backgroundColor: "#0f766e",
            color: "#ffffff",
            borderRadius: "14px",
            padding: "20px 24px",
            marginBottom: "20px",
            boxShadow: "0 4px 12px rgba(15, 118, 110, 0.15)",
          }}
        >
          <h1 style={{ margin: "0 0 6px 0", fontSize: "1.45rem", fontWeight: 700 }}>
            Welcome to Sadaqah Tracker
          </h1>
          <p style={{ margin: "0 0 8px 0", fontSize: "0.95rem", opacity: 0.92 }}>
            Transparent charity & pledge tracking with receipt verification,
            automatic goal closure, and redacted delivery proof.
          </p>
          <div style={{ fontSize: "0.82rem", opacity: 0.85 }}>
            Choose <strong>Donor Portal</strong> to submit a pledge or view proof,
            or <strong>Admin Verification</strong> to review pending receipts.
          </div>
        </div>

        {view === "donor" ? <DonorPortal /> : <AdminVerificationPanel />}
      </main>
    </div>
  );
}
