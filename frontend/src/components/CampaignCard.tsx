import type { Campaign } from "../types/api";

interface CampaignCardProps {
  campaign: Campaign;
  isSelected?: boolean;
  onSelect?: (campaign: Campaign) => void;
}

const API_BASE =
  ((import.meta as { env?: Record<string, string | undefined> }).env
    ?.VITE_API_BASE_URL as string | undefined) || "http://localhost:8000/api";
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

  const isDelivered = campaign.status === "delivered";
  const isClosed = campaign.status === "closed";

  const statusStyles =
    campaign.status === "open"
      ? { bg: "#dcfce7", text: "#166534", label: "Open" }
      : isClosed
      ? { bg: "#fef3c7", text: "#92400e", label: "Closed" }
      : { bg: "#0f766e", text: "#ffffff", label: "Delivered" };

  const proofUrl = campaign.proof_image_url
    ? campaign.proof_image_url.startsWith("http")
      ? campaign.proof_image_url
      : `${SERVER_ORIGIN}${campaign.proof_image_url}`
    : null;

  return (
    <div
      onClick={() => onSelect?.(campaign)}
      style={{
        border: isSelected ? "2px solid #0f766e" : "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "16px",
        backgroundColor: "#ffffff",
        cursor: onSelect ? "pointer" : "default",
        boxShadow: isSelected
          ? "0 4px 12px rgba(15, 118, 110, 0.12)"
          : "0 1px 2px rgba(0, 0, 0, 0.04)",
        transition: "all 0.2s ease",
        boxSizing: "border-box",
      }}
    >
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: "8px",
          marginBottom: "6px",
        }}
      >
        <h3
          style={{
            margin: 0,
            fontSize: "1.05rem",
            fontWeight: 600,
            color: "#111827",
          }}
        >
          {campaign.title}
        </h3>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
          {progress >= 100 && (
            <span
              style={{
                backgroundColor: "#e5e7eb",
                color: "#374151",
                padding: "3px 8px",
                borderRadius: "999px",
                fontSize: "11px",
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              100% Funded
            </span>
          )}
          <span
            style={{
              backgroundColor: statusStyles.bg,
              color: statusStyles.text,
              padding: "3px 10px",
              borderRadius: "999px",
              fontSize: "11px",
              textTransform: "uppercase",
              fontWeight: 700,
            }}
          >
            {statusStyles.label}
          </span>
        </div>
      </div>

      <p style={{ margin: "0 0 12px", color: "#6b7280", fontSize: "0.875rem" }}>
        Category: <strong style={{ color: "#374151" }}>{campaign.category}</strong>
      </p>

      <div
        style={{
          width: "100%",
          height: "10px",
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
            backgroundColor: isDelivered ? "#059669" : "#0f766e",
            borderRadius: "999px",
            transition: "width 0.3s ease",
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          gap: "6px",
          fontSize: "0.875rem",
          color: "#374151",
        }}
      >
        <span>
          <strong>{campaign.verified_amount.toLocaleString()} ETB</strong> /{" "}
          {campaign.target_amount.toLocaleString()} ETB ({progress}%)
        </span>
        <span style={{ color: "#6b7280" }}>
          Remaining:{" "}
          <strong style={{ color: "#111827" }}>
            {campaign.remaining_amount.toLocaleString()} ETB
          </strong>
        </span>
      </div>

      {proofUrl && (
        <div
          style={{
            marginTop: "12px",
            paddingTop: "12px",
            borderTop: "1px solid #f3f4f6",
          }}
        >
          <p style={{ margin: "0 0 6px", fontSize: "0.8rem", color: "#6b7280" }}>
            Redacted Proof Document:
          </p>
          <img
            src={proofUrl}
            alt={`Proof for ${campaign.title}`}
            style={{
              maxWidth: "100%",
              maxHeight: "180px",
              borderRadius: "8px",
              border: "1px solid #e5e7eb",
              objectFit: "cover",
            }}
          />
        </div>
      )}
    </div>
  );
}