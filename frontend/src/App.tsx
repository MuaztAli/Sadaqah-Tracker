import { useState } from "react";
import { DonorPortal } from "./pages/DonorPortal";
import { AdminVerificationPanel } from "../admin-ui/AdminVerificationPanel";

export default function App() {
  const [view, setView] = useState<"donor" | "admin">("donor");

  const getTabStyle = (isActive: boolean): React.CSSProperties => ({
    flex: "1 1 140px",
    maxWidth: "220px",
    minHeight: "40px",
    padding: "10px 18px",
    borderRadius: "8px",
    border: isActive ? "1px solid #0f766e" : "1px solid transparent",
    cursor: "pointer",
    fontSize: "0.95rem",
    fontWeight: 600,
    backgroundColor: isActive ? "#0f766e" : "transparent",
    color: isActive ? "#ffffff" : "#374151",
    boxShadow: isActive ? "0 1px 3px rgba(15, 118, 110, 0.25)" : "none",
    transition: "all 0.2s ease",
  });

  return (
    <div
      style={{
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
        color: "#111827",
      }}
    >
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 20,
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
          padding: "12px 16px",
        }}
      >
        <nav
          aria-label="Primary view switcher"
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            justifyContent: "center",
            alignItems: "center",
            maxWidth: "460px",
            margin: "0 auto",
            padding: "4px",
            backgroundColor: "#f3f4f6",
            borderRadius: "10px",
          }}
        >
          <button
            type="button"
            aria-pressed={view === "donor"}
            onClick={() => setView("donor")}
            style={getTabStyle(view === "donor")}
          >
            Donor Portal
          </button>
          <button
            type="button"
            aria-pressed={view === "admin"}
            onClick={() => setView("admin")}
            style={getTabStyle(view === "admin")}
          >
            Admin Verification
          </button>
        </nav>
      </header>

      <main
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          padding: "20px 16px 40px",
          boxSizing: "border-box",
        }}
      >
        {view === "donor" ? <DonorPortal /> : <AdminVerificationPanel />}
      </main>
    </div>
  );
}