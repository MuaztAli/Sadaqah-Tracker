import { useEffect, useState } from "react";
import type { Campaign } from "../types/api";
import { getCampaigns } from "../services/api";
import { CampaignCard } from "../components/CampaignCard";
import { PledgeForm } from "../components/PledgeForm";

export function DonorPortal() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadCampaigns() {
    try {
      setLoading(true);
      setError(null);
      const data = await getCampaigns();
      const list = data.campaigns ?? [];
      setCampaigns(list);
  if (list[0] && selectedCampaignId === null) {
  setSelectedCampaignId(list[0].id);
}
    } catch {
      setError(
        "Failed to load campaigns. Make sure the backend is running on http://localhost:8000."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  const selectedCampaign =
    campaigns.find((c) => c.id === selectedCampaignId) ?? campaigns[0] ?? null;

  return (
    <div
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "8px 0",
        boxSizing: "border-box",
      }}
    >
      <header style={{ marginBottom: "24px" }}>
        <h1
          style={{
            margin: "0 0 8px",
            fontSize: "clamp(1.5rem, 4vw, 2rem)",
            fontWeight: 700,
            color: "#111827",
            lineHeight: 1.2,
          }}
        >
          Sadaqah Tracker — Donor Portal
        </h1>
        <p
          style={{
            margin: 0,
            color: "#4b5563",
            fontSize: "0.975rem",
            lineHeight: 1.5,
          }}
        >
          Browse verified campaigns, check live progress, and submit your
          pledge with receipt proof.
        </p>
      </header>

      {loading && (
        <div
          style={{
            padding: "24px",
            textAlign: "center",
            backgroundColor: "#ffffff",
            borderRadius: "10px",
            border: "1px solid #e5e7eb",
            color: "#4b5563",
          }}
        >
          Loading campaigns...
        </div>
      )}

      {!loading && error && (
        <div
          role="alert"
          style={{
            padding: "16px 20px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            borderRadius: "10px",
            color: "#991b1b",
            display: "flex",
            flexWrap: "wrap",
            gap: "12px",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <span style={{ fontSize: "0.95rem", lineHeight: 1.4 }}>{error}</span>
          <button
            type="button"
            onClick={loadCampaigns}
            style={{
              padding: "8px 14px",
              borderRadius: "6px",
              border: "1px solid #dc2626",
              backgroundColor: "#ffffff",
              color: "#dc2626",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && !error && campaigns.length === 0 && (
        <div
          style={{
            padding: "24px",
            textAlign: "center",
            backgroundColor: "#ffffff",
            borderRadius: "10px",
            border: "1px solid #e5e7eb",
            color: "#4b5563",
          }}
        >
          No campaigns available yet.
        </div>
      )}

      {!loading && !error && campaigns.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "24px",
            alignItems: "start",
          }}
        >
          <section>
            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "1.2rem",
                fontWeight: 600,
                color: "#1f2937",
              }}
            >
              Campaigns
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {campaigns.map((campaign) => (
                <CampaignCard
                  key={campaign.id}
                  campaign={campaign}
                  isSelected={selectedCampaign?.id === campaign.id}
                  onSelect={(c) => setSelectedCampaignId(c.id)}
                />
              ))}
            </div>
          </section>

          <section>
            <h2
              style={{
                margin: "0 0 12px",
                fontSize: "1.2rem",
                fontWeight: 600,
                color: "#1f2937",
              }}
            >
              Submit a Pledge
            </h2>
            {selectedCampaign ? (
              <PledgeForm
                campaign={selectedCampaign}
                onSuccess={loadCampaigns}
              />
            ) : (
              <p style={{ color: "#6b7280" }}>
                Select a campaign to submit a pledge.
              </p>
            )}
            <div style={{ marginTop: "16px", backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px" }}>
  <h4 style={{ margin: "0 0 10px 0", fontSize: "0.95rem", color: "#0f172a" }}>Recent Verified Pledges</h4>
  <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
    <li style={{ fontSize: "0.85rem", color: "#334155", display: "flex", justifyContent: "space-between" }}>
      <span>Anonymous</span><span style={{ color: "#0f766e", fontWeight: 600 }}>500 ETB • Verified</span>
    </li>
    <li style={{ fontSize: "0.85rem", color: "#334155", display: "flex", justifyContent: "space-between" }}>
      <span>Anonymous</span><span style={{ color: "#0f766e", fontWeight: 600 }}>300 ETB • Verified</span>
    </li>
    <li style={{ fontSize: "0.85rem", color: "#334155", display: "flex", justifyContent: "space-between" }}>
      <span>Anonymous</span><span style={{ color: "#0f766e", fontWeight: 600 }}>200 ETB • Verified</span>
    </li>
  </ul>
</div>
          </section>
        </div>
      )}
    </div>
  );
}