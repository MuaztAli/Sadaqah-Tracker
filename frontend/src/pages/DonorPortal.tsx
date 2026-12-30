import { useEffect, useState } from "react";
import type { Campaign } from "../types/api";
import { getCampaigns } from "../services/api";
import { CampaignCard } from "../components/CampaignCard";
import { PledgeForm } from "../components/PledgeForm";

type Language = "EN" | "OM" | "AM";

const portalText: Record<Language, {
  title: string;
  subtitle: string;
  loading: string;
  loadError: string;
  retry: string;
  totalVerified: string;
  openCampaigns: string;
  deliveredProof: string;
  campaignsHeading: string;
  pledgeHeading: string;
  empty: string;
}> = {
  EN: {
    title: "Sadaqah Tracker — Donor Portal",
    subtitle: "Browse verified campaigns, check live progress, and submit your pledge with receipt proof.",
    loading: "Loading campaigns...",
    loadError: "Failed to load campaigns. Make sure the backend is running on http://localhost:8000.",
    retry: "Retry",
    totalVerified: "TOTAL VERIFIED",
    openCampaigns: "OPEN CAMPAIGNS",
    deliveredProof: "DELIVERED PROOF",
    campaignsHeading: "Campaigns",
    pledgeHeading: "Submit a Pledge",
    empty: "No campaigns found yet.",
  },
  OM: {
    title: "Sadaqah Tracker — Kutaa Arjoomaa",
    subtitle: "Duulota mirkaneeffaman ilaali, guddina kallattii hordofi, waadaa kee ragaa nagahee waliin galchi.",
    loading: "Duulota fe'aa jira...",
    loadError: "Duulota fe'uun hin danda'amne. Backend http://localhost:8000 irratti hojjechaa jiraachuu mirkaneeffadhu.",
    retry: "Irra deebi'ii yaali",
    totalVerified: "WALIIGALA MIRKANEEFFAME",
    openCampaigns: "DUULOTA BANAA",
    deliveredProof: "RAGAA GAHUMSAA",
    campaignsHeading: "Duulota",
    pledgeHeading: "Waadaa Galchi",
    empty: "Hamma ammaatti duulli hin argamne.",
  },
  AM: {
    title: "ሰደቃ ትራከር — የለጋሾች ፖርታል",
    subtitle: "የተረጋገጡ ዘመቻዎችን ይመልከቱ፣ የቀጥታ እድገትን ይከታተሉ እና ቃል ኪዳንዎን ከደረሰኝ ጋር ያስገቡ።",
    loading: "ዘመቻዎችን በመጫን ላይ...",
    loadError: "ዘመቻዎችን መጫን አልተቻለም። ባክኤንዱ በ http://localhost:8000 ላይ መስራቱን ያረጋግጡ።",
    retry: "እንደገና ሞክር",
    totalVerified: "ጠቅላላ የተረጋገጠ",
    openCampaigns: "ክፍት ዘመቻዎች",
    deliveredProof: "የደረሰ ማረጋገጫ",
    campaignsHeading: "ዘመቻዎች",
    pledgeHeading: "ቃል ኪዳን ያስገቡ",
    empty: "እስካሁን ምንም ዘመቻዎች አልተገኙም።",
  },
};

export function DonorPortal({ language = "EN" }: { language?: Language }) {
  const t = portalText[language];
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState<number | null>(null);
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
      setError(t.loadError);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCampaigns();
  }, []);

  const totalVerified = campaigns.reduce((sum, c) => sum + (c.verified_amount ?? 0), 0);
  const openCount = campaigns.filter((c) => c.status === "open").length;
  const deliveredCount = campaigns.filter((c) => c.status === "delivered").length;
  const selectedCampaign = campaigns.find((c) => c.id === selectedCampaignId) ?? null;

  return (
    <div>
      <h2 style={{ fontSize: "1.4rem", fontWeight: 700, margin: "0 0 4px 0" }}>
        {t.title}
      </h2>
      <p style={{ fontSize: "0.92rem", color: "#64748b", margin: "0 0 20px 0" }}>
        {t.subtitle}
      </p>

      {loading && <p>{t.loading}</p>}

      {error && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "12px 16px",
            borderRadius: "10px",
            marginBottom: "20px",
          }}
        >
          <span>{t.loadError}</span>
          <button
            onClick={loadCampaigns}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #fca5a5",
              color: "#991b1b",
              padding: "6px 12px",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            {t.retry}
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "12px",
              marginBottom: "20px",
            }}
          >
            <div style={{ backgroundColor: "#f0fdfa", border: "1px solid #ccfbf1", borderRadius: "10px", padding: "12px 16px" }}>
              <div style={{ fontSize: "0.75rem", color: "#0f766e", fontWeight: 600 }}>{t.totalVerified}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#0f172a" }}>
                {totalVerified.toLocaleString()} ETB
              </div>
            </div>

            <div style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px" }}>
              <div style={{ fontSize: "0.75rem", color: "#475569", fontWeight: 600 }}>{t.openCampaigns}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#0f172a" }}>{openCount}</div>
            </div>

            <div style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "12px 16px" }}>
              <div style={{ fontSize: "0.75rem", color: "#475569", fontWeight: 600 }}>{t.deliveredProof}</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#0f766e" }}>{deliveredCount}</div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "20px" }}>
            <div>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "1.1rem" }}>{t.campaignsHeading}</h3>
              {campaigns.length === 0 ? (
                <p>{t.empty}</p>
              ) : (
                <div style={{ display: "grid", gap: "12px" }}>
                  {campaigns.map((campaign) => (
                    <CampaignCard
                      key={campaign.id}
                      campaign={campaign}
                      selected={campaign.id === selectedCampaignId}
                      onSelect={() => setSelectedCampaignId(campaign.id)}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 style={{ margin: "0 0 12px 0", fontSize: "1.1rem" }}>{t.pledgeHeading}</h3>
              {selectedCampaign && (
                <PledgeForm campaign={selectedCampaign} onSubmitted={loadCampaigns} />
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
