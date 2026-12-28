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
      setError(null);
      const data = await getCampaigns();
      const list = data.campaigns ?? [];
      setCampaigns(list);
      if (list.length > 0 && selectedCampaignId === null) {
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
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      <header style={{ marginBottom: "20px" }}>
        <h1 style={{ margin: "0 0 6px" }}>Sadaqah Tracker — Donor Portal</h1>
        <p style={{ margin: 0, color: "#4b5563" }}>
          Browse verified campaigns, check live progress, and submit your
          pledge with receipt proof.
        </p>
      </header>

      {loading && <p>Loading campaigns...</p>}
      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}

      {!loading && !error && campaigns.length === 0 && (
        <p>No campaigns available yet.</p>
      )}

      {!loading && campaigns.length > 0 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            alignItems: "start",
          }}
        >
          <section>
            <h2 style={{ marginTop: 0 }}>Campaigns</h2>
            {campaigns.map((campaign) => (
              <CampaignCard
                key={campaign.id}
                campaign={campaign}
                isSelected={selectedCampaign?.id === campaign.id}
                onSelect={(c) => setSelectedCampaignId(c.id)}
              />
            ))}
          </section>

          <section>
            <h2 style={{ marginTop: 0 }}>Submit a Pledge</h2>
            {selectedCampaign ? (
              <PledgeForm
                campaign={selectedCampaign}
                onSuccess={loadCampaigns}
              />
            ) : (
              <p>Select a campaign to submit a pledge.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
