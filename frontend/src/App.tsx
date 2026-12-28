import { useState } from "react";
import { DonorPortal } from "./pages/DonorPortal";
import { AdminVerificationPanel } from "../admin-ui/AdminVerificationPanel";

export default function App() {
  const [view, setView] = useState<"donor" | "admin">("donor");

  return (
    <main
      style={{
        fontFamily: "system-ui, sans-serif",
        minHeight: "100vh",
        backgroundColor: "#f3f4f6",
      }}
    >
      <nav
        style={{
          display: "flex",
          gap: "12px",
          padding: "12px 20px",
          backgroundColor: "#ffffff",
          borderBottom: "1px solid #e5e7eb",
          justifyContent: "center",
        }}
      >
        <button
          type="button"
          onClick={() => setView("donor")}
          style={{
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            backgroundColor: view === "donor" ? "#0f766e" : "#e5e7eb",
            color: view === "donor" ? "#ffffff" : "#1f2937",
          }}
        >
          Donor Portal
        </button>
        <button
          type="button"
          onClick={() => setView("admin")}
          style={{
            padding: "8px 16px",
            borderRadius: "6px",
            border: "none",
            cursor: "pointer",
            fontWeight: 600,
            backgroundColor: view === "admin" ? "#0f766e" : "#e5e7eb",
            color: view === "admin" ? "#ffffff" : "#1f2937",
          }}
        >
          Admin Verification
        </button>
      </nav>

      {view === "donor" ? <DonorPortal /> : <AdminVerificationPanel />}
    </main>
  );
}
