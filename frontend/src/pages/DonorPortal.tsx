import React, { useEffect, useState } from "react";
import { CampaignCard, type Campaign } from "../components/CampaignCard";
import { PledgeForm } from "../components/PledgeForm";

const API_BASE = (import.meta as any).env?.VITE_API_URL || "https://sadaqah-tracker-api.onrender.com";

interface DonorPortalProps {
  language?: "EN" | "OM" | "AM";
}

interface PledgeStatusResult {
  id: number;
  campaign_id: number;
  amount: number;
  reference_number: string;
  status: string;
  rejection_reason?: string | null;
  created_at: string;
}

export const DonorPortal: React.FC<DonorPortalProps> = ({ language = "EN" }) => {
  const donorLang = (typeof language === "string" ? language : "en").toLowerCase();
  const tDonor = {
    portalTitle: donorLang === "om" ? "Sadaqah Tracker — Kutaa Arjoomaa" : donorLang === "am" ? "Sadaqah Tracker — የለጋሾች መግቢያ" : "Sadaqah Tracker — Donor Portal",
    portalSubtitle: donorLang === "om" ? "Sababa barbaachisummaa isaa ilaaluuf, ragaa haguugame arguuf, odeeffannoo baankii argachuu fi waadaa galchuuf mata duree duulaa kamiyyuu tuqaa." : donorLang === "am" ? "ለምን እንደሚያስፈልግ ለማየት፣ ግላዊነቱ የተጠበቀ ማስረጃ ለመመልከት፣ የባንክ መረጃ ለማግኘት እና ቃል ለመግባት የዘመቻውን ርዕስ ይጫኑ።" : "Click any campaign title to see why it is needed, view privacy-blurred proof, get account details, and submit your pledge.",
    totalVerified: donorLang === "om" ? "WALIIGALA MIRKANAA'E" : donorLang === "am" ? "ጠቅላላ የተረጋገጠ" : "TOTAL VERIFIED",
    openCampaigns: donorLang === "om" ? "DUULA BANAADHA" : donorLang === "am" ? "ክፍት ዘመቻዎች" : "OPEN CAMPAIGNS",
    deliveredProof: donorLang === "om" ? "RAGAA GAHUMSAA" : donorLang === "am" ? "የተሰራጨ ማስረጃ" : "DELIVERED PROOF",
    backToCampaigns: donorLang === "om" ? "← Gara Duulaatti Deebi'i" : donorLang === "am" ? "← ወደ ዘመቻዎች ተመለስ" : "← Back to Campaigns",
    checkTitle: donorLang === "om" ? "Haala Waadaa Keetii Mirkaneessi (Dhokataa)" : donorLang === "am" ? "የመዋጮዎን ሁኔታ ያረጋግጡ (ስም-አልባ)" : "Check Your Pledge Status (Anonymous)",
    checkDesc: donorLang === "om" ? "Waadaan kee eegaa jiraachuu, mirkanaa'uu ykn kufuu isaa ilaaluuf lakkoofsa referensii (fkn, FT2612281234) galchi." : donorLang === "am" ? "መዋጮዎ በመጠባበቅ ላይ መሆኑን፣ መረጋገጡን ወይም ውድቅ መደረጉን ለማየት የማጣቀሻ ቁጥርዎን (ለምሳሌ FT2612281234) ያስገቡ።" : "Enter your transaction reference number (e.g., FT2612281234) to see if your pledge is pending, verified, or rejected.",
    checkPlaceholder: donorLang === "om" ? "Referensii galchi (fkn, FT2612281234)" : donorLang === "am" ? "ማጣቀሻ ያስገቡ (ለምሳሌ FT2612281234)" : "Enter reference (e.g., FT2612281234)",
    checkBtn: donorLang === "om" ? "Haala Ilaali" : donorLang === "am" ? "ሁኔታውን አረጋግጥ" : "Check Status",
  };

  const [copiedAccount, setCopiedAccount] = useState(false);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Anonymous pledge status lookup
  const [statusRef, setStatusRef] = useState("");
  const [copiedLink, setCopiedLink] = useState(false);
  const [statusResult, setStatusResult] = useState<PledgeStatusResult | null>(null);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);

  const loadCampaigns = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE}/api/campaigns`);
      if (!res.ok) throw new Error("Failed to load campaigns");
      const data = await res.json();
      const list = Array.isArray(data) ? data : (data.campaigns || data.data || []); setCampaigns(list);
      if (selectedCampaign) {
        const updated = list.find((c: Campaign) => c.id === selectedCampaign.id);
        if (updated) setSelectedCampaign(updated);
      } else {
        const params = new URLSearchParams(window.location.search);
        const cid = Number(params.get("campaign"));
        if (cid) {
          const found = list.find((c: Campaign) => c.id === cid);
          if (found) setSelectedCampaign(found);
        }
      }
    } catch {
      setError("Failed to load campaigns. Make sure the backend is running on https://sadaqah-tracker-api.onrender.com.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!statusRef.trim()) return;
    setCheckingStatus(true);
    setStatusError(null);
    setStatusResult(null);
    try {
      const res = await fetch(`${API_BASE}/api/pledges/status?ref=${encodeURIComponent(statusRef.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setStatusError(data?.error?.message || data?.message || "No pledge found for that reference.");
      } else {
        setStatusResult(data);
      }
    } catch {
      setStatusError("Could not reach backend to check status.");
    } finally {
      setCheckingStatus(false);
    }
  };

  const totalVerified = campaigns.reduce((sum, c) => sum + (c.verified_amount || 0), 0);
  const openCount = campaigns.filter((c) => c.status === "open").length;
  const deliveredCount = campaigns.filter((c) => c.status === "delivered").length;

  return (
    <div style={{ display: "grid", gap: "20px" }}>
      {/* Header Banner */}
      <div
        style={{
          backgroundColor: "#0F172A",
          color: "#ffffff",
          borderRadius: "14px",
          padding: "20px 24px",
        }}
      >
        <h2 style={{ margin: "0 0 4px 0", fontSize: "1.4rem" }}>{tDonor.portalTitle}</h2>
        <p style={{ margin: 0, fontSize: "0.9rem", opacity: 0.9 }}>
          {tDonor.portalSubtitle}
        </p>
      </div>

      {/* Stats Strip */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px" }}>
        {[
          { label: "TOTAL VERIFIED", value: `${totalVerified.toLocaleString()} ETB` },
          { label: "OPEN CAMPAIGNS", value: `${openCount}` },
          { label: "DELIVERED PROOF", value: `${deliveredCount}` },
        ].map((stat) => (
          <div
            key={stat.label}
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "14px 16px",
            }}
          >
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "#64748b", letterSpacing: "0.04em" }}>
              {stat.label}
            </div>
            <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#0F172A", marginTop: "4px" }}>
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {error && (
        <div
          style={{
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            padding: "12px 16px",
            borderRadius: "10px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>{error}</span>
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
            Retry
          </button>
        </div>
      )}

      {/* DETAIL VIEW when a campaign is clicked */}
      {selectedCampaign ? (
        <div style={{ display: "grid", gap: "16px" }}>
          <button
            onClick={() => {
              setSelectedCampaign(null);
              const url = new URL(window.location.href);
              url.searchParams.delete("campaign");
              window.history.replaceState({}, "", url.toString());
            }}
            style={{
              width: "fit-content",
              background: "#e2e8f0",
              border: "none",
              padding: "8px 14px",
              borderRadius: "8px",
              fontWeight: 600,
              color: "#0f172a",
              cursor: "pointer",
            }}
          >
            {tDonor.backToCampaigns}
          </button>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #e2e8f0",
              borderRadius: "14px",
              padding: "22px",
              display: "grid",
              gap: "16px",
            }}
          >
            <div>
              <span
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 700,
                  textTransform: "uppercase",
                  padding: "3px 10px",
                  borderRadius: "999px",
                  backgroundColor: selectedCampaign.status === "open" ? "#ccfbf1" : "#dcfce7",
                  color: selectedCampaign.status === "open" ? "#0F172A" : "#D97706",
                }}
              >
                {selectedCampaign.status}
              </span>
              <h3 style={{ margin: "10px 0 4px 0", fontSize: "1.4rem", color: "#0f172a" }}>
                {selectedCampaign.title}
              </h3>
              <div style={{ fontSize: "0.85rem", color: "#64748b" }}>
                Category: <strong>{selectedCampaign.category}</strong> ·{" "}
                <strong>{selectedCampaign.verified_amount.toLocaleString()} ETB</strong> raised of{" "}
                {selectedCampaign.target_amount.toLocaleString()} ETB
              </div>
            </div>

            {/* Privacy-Blurred Photo */}
            {selectedCampaign.photo_url && (
              <div style={{ position: "relative", borderRadius: "12px", overflow: "hidden", maxWidth: "460px" }}>
                <img
                  src={selectedCampaign.photo_url}
                  alt="Campaign support (blurred for privacy)"
                  style={{
                    width: "100%",
                    height: "220px",
                    objectFit: "cover",
                    filter: "blur(12px)",
                    display: "block",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    bottom: "10px",
                    left: "10px",
                    backgroundColor: "rgba(15, 23, 42, 0.78)",
                    color: "#ffffff",
                    fontSize: "0.75rem",
                    fontWeight: 600,
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  Blurred for privacy
                </span>
              </div>
            )}

            {/* Story / Why It's Needed */}
            <div style={{ backgroundColor: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0F172A", marginBottom: "6px" }}>
                WHY IT IS NEEDED
              </div>
              <p style={{ margin: 0, fontSize: "0.94rem", color: "#334155", lineHeight: 1.55 }}>
                {selectedCampaign.description || "No detailed description provided yet by the admin."}
              </p>
            </div>

            {/* Where to Send Money */}
            <div style={{ backgroundColor: "#f0fdfa", border: "1px solid #99f6e4", borderRadius: "10px", padding: "14px 16px" }}>
              <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#0F172A", marginBottom: "6px" }}>
                WHERE TO SEND YOUR DONATION
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ fontSize: "0.94rem", color: "#0f172a", fontWeight: 600, whiteSpace: "pre-line", flex: 1 }}>
                  {selectedCampaign.account_info || "Admin has not posted receiving account details for this campaign yet."}
                </div>
                {selectedCampaign.account_info && (
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(selectedCampaign.account_info || "");
                      setCopiedAccount(true);
                      setTimeout(() => setCopiedAccount(false), 2000);
                    }}
                    style={{
                      background: copiedAccount ? "#0f766e" : "#e0f2fe",
                      color: copiedAccount ? "#ffffff" : "#0369a1",
                      border: "none",
                      padding: "6px 12px",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {copiedAccount ? "Copied! ✓" : "Copy Account"}
                  </button>
                )}
              </div>
            </div>

            {/* Share Campaign */}
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
              <button
                type="button"
                onClick={() => {
                  const url = `${window.location.origin}/?campaign=${selectedCampaign.id}`;
                  if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url).then(() => {
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    });
                  }
                }}
                style={{
                  backgroundColor: "#e2e8f0",
                  color: "#0f172a",
                  border: "none",
                  padding: "8px 14px",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {copiedLink ? "Link Copied!" : "Copy Link"}
              </button>
              <a
                href={`https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}/?campaign=${selectedCampaign.id}`)}&text=${encodeURIComponent(
                  `Support "${selectedCampaign.title}" on Sadaqah Tracker (Goal: ${selectedCampaign.target_amount.toLocaleString()} ETB)`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  backgroundColor: "#0088cc",
                  color: "#ffffff",
                  textDecoration: "none",
                  padding: "8px 14px",
                  borderRadius: "8px",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                  display: "inline-block",
                }}
              >
                Share on Telegram
              </a>
            </div>

            {/* Redacted Delivery Proof if available */}
            {selectedCampaign.proof_image_url && (
              <div style={{ fontSize: "0.88rem" }}>
                <strong>Redacted Delivery Proof: </strong>
                <a href={selectedCampaign.proof_image_url} target="_blank" rel="noreferrer" style={{ color: "#0F172A" }}>
                  View Proof Document
                </a>
              </div>
            )}
          </div>

          {/* Pledge Form for Selected Campaign */}
          {selectedCampaign.status === "open" ? (
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: "14px",
                padding: "20px",
              }}
            >
              <PledgeForm language={language} campaign={selectedCampaign as any} onSuccess={loadCampaigns} />
            </div>
          ) : (
            (() => {
              const lang = (typeof language === "string" ? language : "en").toLowerCase();
              const closedText =
                lang === "om"
                  ? {
                      title: "Alhamdulillah! Galmi Guutameera (Ofumaan Cufame)",
                      body: "Duulli kun galma isaa waan ga'eef, herrega qulqulluu eeguuf waadaa haaraa fudhachuu dhaabeera.",
                      hadith: "“Gaaddisni mu'uminaa Guyyaa Qiyaamaa sadaqaa isaati.” — (Tirmizii)",
                      cta: "Mindaa argachuu fi Masjiida & barattoota gara fuulduraa gargaaruu barbaadduu?",
                      btn: "Gara General Fund Arjoomaa →",
                    }
                  : lang === "am"
                  ? {
                      title: "አልሐምዱሊላህ! ግቡ ተሳክቷል (በራሱ ተዘግቷል)",
                      body: "ይህ ዘመቻ ግቡን ስላሳካ የሒሳብ ጥራትን ለመጠበቅ አዲስ ቃል መግባት (መዋጮ) አቁሟል።",
                      hadith: "“በትንሣኤ ቀን የአማኝ ጥላው ምጽዋቱ (ሰደቃው) ነው።” — (ቲርሚዚ)",
                      cta: "ምንዳ ለማግኘት እና መስጂዱንና የወደፊት ተማሪዎችን ለመደገፍ ይፈልጋሉ?",
                      btn: "ወደ General Fund ይለግሱ →",
                    }
                  : {
                      title: "Alhamdulillah! Goal Reached (Auto-Closed)",
                      body: "This campaign has reached its goal and is no longer accepting pledges to keep accounting accurate.",
                      hadith: "“The believer’s shade on the Day of Resurrection will be their charity.” — (Tirmidhi)",
                      cta: "Still want to earn the reward and support the Masjid & future students?",
                      btn: "Donate to General Fund →",
                    };

              return (
                <div
                  style={{
                    backgroundColor: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                    color: "#14532d",
                    padding: "18px 20px",
                    borderRadius: "12px",
                    lineHeight: 1.6,
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: "1.02rem", marginBottom: "8px", color: "#15803d" }}>
                    {closedText.title}
                  </div>
                  <p style={{ margin: "0 0 10px 0", fontSize: "0.95rem" }}>
                    {closedText.body}
                  </p>
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #dcfce7",
                      borderRadius: "10px",
                      padding: "12px 14px",
                      margin: "12px 0",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontSize: "1.08rem", fontWeight: 700, color: "#14532d", marginBottom: "6px", direction: "rtl" }}>
                      «ظِلُّ الْمُؤْمِنِ يَوْمَ الْقِيَامَةِ صَدَقَتُهُ»
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#166534", fontStyle: "italic" }}>
                      {closedText.hadith}
                    </div>
                  </div>
                  <p style={{ margin: "0 0 12px 0", fontSize: "0.92rem", color: "#166534" }}>
                    {closedText.cta}
                  </p>
                  <a
                    href="/?campaign=6"
                    style={{
                      display: "inline-block",
                      backgroundColor: "#15803d",
                      color: "#ffffff",
                      padding: "10px 18px",
                      borderRadius: "8px",
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    {closedText.btn}
                  </a>
                </div>
              );
            })()
          )}
        </div>
      ) : (
        /* LIST VIEW */
        <div style={{ display: "grid", gap: "14px" }}>
          <h3 style={{ margin: 0, fontSize: "1.1rem", color: "#0f172a" }}>Campaigns</h3>
          {loading ? (
            <div style={{ color: "#64748b" }}>Loading campaigns...</div>
          ) : campaigns.length === 0 ? (
            <div style={{ color: "#64748b" }}>No campaigns posted yet.</div>
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "14px" }}>
              {campaigns.map((c) => (
                <CampaignCard key={c.id} campaign={c} onSelect={setSelectedCampaign} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Anonymous Pledge Status Check Box */}
      <div
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "14px",
          padding: "18px 20px",
        }}
      >
        <h3 style={{ margin: "0 0 6px 0", fontSize: "1rem", color: "#0F172A" }}>
          {tDonor.checkTitle}
        </h3>
        <p style={{ margin: "0 0 12px 0", fontSize: "0.85rem", color: "#64748b" }}>
          {tDonor.checkDesc}
        </p>
        <form onSubmit={handleCheckStatus} style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          <input
            type="text"
            value={statusRef}
            onChange={(e) => setStatusRef(e.target.value)}
            placeholder={tDonor.checkPlaceholder}
            style={{
              flex: 1,
              minWidth: "220px",
              padding: "9px 12px",
              borderRadius: "8px",
              border: "1px solid #cbd5e1",
              fontSize: "0.9rem",
              color: "#0f172a",
            }}
          />
          <button
            type="submit"
            disabled={checkingStatus}
            style={{
              backgroundColor: "#0F172A",
              color: "#ffffff",
              border: "none",
              padding: "9px 16px",
              borderRadius: "8px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {checkingStatus ? "Checking..." : "Check Status"}
          </button>
        </form>

        {statusError && (
          <div style={{ marginTop: "10px", fontSize: "0.88rem", color: "#b91c1c" }}>{statusError}</div>
        )}
        {statusResult && (
          <div
            style={{
              marginTop: "12px",
              padding: "12px 14px",
              borderRadius: "8px",
              backgroundColor:
                ["verified", "approved"].includes((statusResult.status || "").toLowerCase())
                  ? "#f0fdf4"
                  : statusResult.status === "rejected"
                  ? "#fef2f2"
                  : "#fffbeb",
              border: "1px solid #e2e8f0",
              fontSize: "0.9rem",
              color: "#0f172a",
            }}
          >
            <div>
              <strong>Ref:</strong> {statusResult.reference_number} · <strong>Amount:</strong> {statusResult.amount} ETB ·{" "}
              <strong>Status:</strong>{" "}
              <span style={{ textTransform: "uppercase", fontWeight: 700 }}>{statusResult.status}</span>
            </div>
            {["verified", "approved"].includes((statusResult.status || "").toLowerCase()) && (
              <div style={{ marginTop: "6px", color: "#065f46", fontSize: "0.84rem" }}>
                Your contribution is verified and counted toward the campaign goal.
              </div>
            )}
            {statusResult.status === "pending" && (
              <div style={{ marginTop: "6px", color: "#92400e", fontSize: "0.84rem" }}>
                Receipt submitted — waiting for an authorized administrator to verify.
              </div>
            )}
            {statusResult.status === "rejected" && (
              <div style={{ marginTop: "6px", color: "#991b1b" }}>
                <strong>Reason:</strong> {statusResult.rejection_reason || "No reason provided by admin."}
              </div>
            )}
            <div style={{ marginTop: "8px", fontSize: "0.78rem", color: "#64748b" }}>
              Privacy protected: returns minimum status only — never donor phone numbers or receipt files.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
