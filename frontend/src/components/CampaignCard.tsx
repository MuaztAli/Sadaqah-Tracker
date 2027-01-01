import React from "react";

export interface Campaign {
  id: number;
  title: string;
  category: string;
  target_amount: number;
  verified_amount: number;
  remaining_amount?: number;
  status: string;
  proof_image_url?: string | null;
  description?: string | null;
  account_info?: string | null;
  photo_url?: string | null;
  created_at?: string;
}

interface CampaignCardProps {
  campaign: Campaign;
  onSelect: (campaign: Campaign) => void;
}

export const CampaignCard: React.FC<CampaignCardProps> = ({ campaign, onSelect }) => {
  const pct =
    campaign.target_amount > 0
      ? Math.min(100, Math.round((campaign.verified_amount / campaign.target_amount) * 100))
      : 0;
  const remaining = Math.max(0, campaign.target_amount - campaign.verified_amount);

  return (
    <div
      onClick={() => onSelect(campaign)}
      style={{
        backgroundColor: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "16px 18px",
        cursor: "pointer",
        transition: "box-shadow 0.15s ease, border-color 0.15s ease",
        boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.borderColor = "#0F172A";
        e.currentTarget.style.boxShadow = "0 4px 10px rgba(15,118,110,0.12)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.borderColor = "#e2e8f0";
        e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,0.04)";
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
        <h3 style={{ margin: 0, fontSize: "1.05rem", color: "#0F172A", textDecoration: "underline" }}>
          {campaign.title}
        </h3>
        <span
          style={{
            fontSize: "0.7rem",
            fontWeight: 700,
            textTransform: "uppercase",
            padding: "3px 8px",
            borderRadius: "999px",
            backgroundColor: campaign.status === "open" ? "#ccfbf1" : "#dcfce7",
            color: campaign.status === "open" ? "#0F172A" : "#D97706",
          }}
        >
          {campaign.status}
        </span>
      </div>

      <div style={{ fontSize: "0.82rem", color: "#64748b", marginTop: "4px", marginBottom: "10px" }}>
        Category: <strong style={{ color: "#334155" }}>{campaign.category}</strong>
      </div>

      <div
        style={{
          height: "8px",
          backgroundColor: "#e2e8f0",
          borderRadius: "999px",
          overflow: "hidden",
          marginBottom: "8px",
        }}
      >
        <div
          style={{
            height: "100%",
            width: `${pct}%`,
            backgroundColor: "#0F172A",
          }}
        />
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "#475569" }}>
        <span>
          <strong>{campaign.verified_amount.toLocaleString()} ETB</strong> / {campaign.target_amount.toLocaleString()} ETB ({pct}%)
        </span>
        <span>Remaining: {remaining.toLocaleString()} ETB</span>
      </div>

      {/* Public Transparency / Activity Timeline */}
      <div
        style={{
          marginTop: "12px",
          paddingTop: "10px",
          borderTop: "1px solid #e2e8f0",
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "4px",
          textAlign: "center",
          fontSize: "0.7rem",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "999px", backgroundColor: "#059669" }} />
          <span style={{ fontWeight: 600, color: "#0F172A" }}>Created</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "999px", backgroundColor: campaign.verified_amount > 0 ? "#059669" : "#cbd5e1" }} />
          <span style={{ fontWeight: 600, color: "#0F172A" }}>Verified</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "999px", backgroundColor: pct >= 100 ? "#059669" : "#D97706" }} />
          <span style={{ fontWeight: 600, color: pct >= 100 ? "#059669" : "#B45309" }}>{pct >= 100 ? "Reached" : `${pct}%`}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "3px" }}>
          <span style={{ width: "8px", height: "8px", borderRadius: "999px", backgroundColor: campaign.status === "delivered" ? "#059669" : "#cbd5e1" }} />
          <span style={{ fontWeight: 600, color: campaign.status === "delivered" ? "#059669" : "#64748b" }}>Delivered</span>
        </div>
      </div>

      <div style={{ marginTop: "10px", fontSize: "0.78rem", fontWeight: 600, color: "#0F172A" }}>
        Click to view details & donate →
      </div>
    </div>
  );
};
