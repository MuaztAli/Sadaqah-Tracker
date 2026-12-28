import type { Campaign } from "../types/api";

interface CampaignCardProps {
  campaign: Campaign;
  isSelected?: boolean;
  onSelect?: (campaign: Campaign) => void;
}

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export function CampaignCard({
  campaign,
  isSelected = false,
  onSelect,
}: CampaignCardProps) {
  const progress =
    campaign.target_amount > 0
      ? Math.min(
          100,
          Math.round((campaign.verified_amount / campaign.target_amount) * 100)
        )
      : 0;

  const statusColor =
    campaign.status === "open"
      ? "#15803d"
      : campaign.status === "closed"
      ? "#b45309"
      : "#1d4ed8";

  const proofUrl = campaign.proof_image_url
    ? campaign.proof_image_url.startsWith("http")
      ? campaign.proof_image_url
      : `${SERVER_ORIGIN}${campaign.proof_image_url}`
    : null;

  return (
    <div
      onClick={() => onSelect?.(campaign)}
      style={{
        border: isSelected ? "2px solid #0f766e" : "1px solid #d1d5db",
        borderRadius: "10px",
        padding: "16px",
        backgroundColor: "#ffffff",
        cursor: onSelect ? "pointer" : "default",
        marginBottom: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "8px",
        }}
      >
        <h3 style={{ margin: 0 }}>{campaign.title}</h3>
        <span
          style={{
            backgroundColor: statusColor,
            color: "#ffffff",
            padding: "4px 10px",
            borderRadius: "999px",
            fontSize: "12px",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          {campaign.status}
        </span>
      </div>

      <p style={{ margin: "6px 0 12px", color: "#4b5563", fontSize: "14px" }}>
        Category: <strong>{campaign.category}</strong>
      </p>

      <div
        style={{
          width: "100%",
          height: "12px",
          backgroundColor: "#e5e7eb",
          borderRadius: "999px",
          overflow: "hidden",
          marginBottom: "8px",
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            backgroundColor: "#0f766e",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          fontSize: "14px",
        }}
      >
        <span>
          Verified: <strong>{campaign.verified_amount} ETB</strong> /{" "}
          {campaign.target_amount} ETB ({progress}%)
        </span>
        <span>
          Remaining: <strong>{campaign.remaining_amount} ETB</strong>
        </span>
      </div>

      {proofUrl && (
        <div style={{ marginTop: "12px" }}>
          <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#4b5563" }}>
            Redacted Proof Document:
          </p>
          <img
            src={proofUrl}
            alt={`Proof for ${campaign.title}`}
            style={{
              maxWidth: "100%",
              maxHeight: "180px",
              borderRadius: "6px",
              border: "1px solid #e5e7eb",
            }}
          />
        </div>
      )}
    </div>
  );
}
