import { useState, type FormEvent } from "react";
import type { Campaign } from "../types/api";
import { submitPledge } from "../services/api";

interface PledgeFormProps {
  language?: string;
  campaign: Campaign;
  onSuccess?: () => void;
}

export function PledgeForm({ campaign, onSuccess, language = "en" }: PledgeFormProps) {
  const pledgeLang = (typeof language === "string" ? language : "en").toLowerCase();
  const tPledge = {
    amount: pledgeLang === "om" ? "Hanga (ETB)" : pledgeLang === "am" ? "መጠን (ብር)" : "Amount (ETB)",
    reference: pledgeLang === "om" ? "Lakkoofsa Referensii" : pledgeLang === "am" ? "የግብይት ማጣቀሻ ቁጥር" : "Transaction Reference",
    receipt: pledgeLang === "om" ? "Nagahee (Receipt) Ol-kaa'i" : pledgeLang === "am" ? "ደረሰኝ ይጫኑ" : "Receipt Upload",
    anonymous: pledgeLang === "om" ? "Arjooma koo dhokataa godhi" : pledgeLang === "am" ? "ልገሳዬ ስም-አልባ ይሁን" : "Keep my donation anonymous",
    submit: pledgeLang === "om" ? "Waadaa Ergi" : pledgeLang === "am" ? "ቃል ኪዳኑን ላክ" : "Submit Pledge",
  };

  const [amount, setAmount] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isOpen = campaign.status === "open";
  const isDelivered = campaign.status === "delivered";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!isOpen) {
      setError("This campaign is no longer accepting pledges.");
      return;
    }

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid positive amount.");
      return;
    }

    if (!referenceNumber.trim()) {
      setError("Please enter your bank transaction reference number.");
      return;
    }

    if (!receiptFile) {
      setError("Please upload a receipt screenshot/image.");
      return;
    }

    const formData = new FormData();
    formData.append("amount", amount);
    formData.append("reference_number", referenceNumber.trim());
    formData.append("is_anonymous", String(isAnonymous));
    formData.append("receipt", receiptFile);

    try {
      setSubmitting(true);
      const res = await submitPledge(campaign.id, formData);

      // Handle backend error JSON since api.ts does not throw yet
      if ("error" in res) {
        const errObj = res as unknown as {
          error?: { message?: string; code?: string };
        };
        setError(
          errObj.error?.message ||
            errObj.error?.code ||
            "Failed to submit pledge."
        );
        return;
      }

      setSuccessMsg(
        `Pledge #${res.id} submitted (${res.amount} ETB) and is pending admin verification.`
      );
      setAmount("");
      setReferenceNumber("");
      setReceiptFile(null);
      onSuccess?.();
    } catch {
      setError("Network error while submitting pledge. Is the backend running?");
    } finally {
      setSubmitting(false);
    }
  }

  const labelStyle: React.CSSProperties = {
    display: "block",
    marginBottom: "6px",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: "#374151",
  };

  const inputStyle: React.CSSProperties = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    fontSize: "0.95rem",
    boxSizing: "border-box",
    backgroundColor: !isOpen || submitting ? "#f3f4f6" : "#ffffff",
    color: "#111827",
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #e5e7eb",
        borderRadius: "12px",
        padding: "20px",
        backgroundColor: "#ffffff",
        boxShadow: "0 1px 2px rgba(0, 0, 0, 0.04)",
        display: "grid",
        gap: "14px",
        boxSizing: "border-box",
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
        Pledge to: {campaign.title}
      </h3>

      {!isOpen && (
        <div
          style={{
            padding: "12px 14px",
            borderRadius: "8px",
            backgroundColor: isDelivered ? "#f0f9ff" : "#fffbeb",
            border: `1px solid ${isDelivered ? "#bae6fd" : "#fde68a"}`,
            color: isDelivered ? "#0c4a6e" : "#92400e",
            fontSize: "0.875rem",
            lineHeight: 1.45,
          }}
        >
          <strong style={{ display: "block", marginBottom: "2px" }}>
            {isDelivered
              ? "Campaign Delivered & Closed"
              : `Campaign is ${campaign.status}`}
          </strong>
          {isDelivered
            ? "Thank you to our donors! This campaign has reached its goal and aid has been delivered. New pledges are disabled."
            : "New pledges are currently disabled for this campaign."}
        </div>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "12px",
        }}
      >
        <div>
          <label htmlFor="amount" style={labelStyle}>
            Amount (ETB)
          </label>
          <input
            id="amount"
            type="number"
            min="1"
            step="1"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={!isOpen || submitting}
            placeholder="e.g. 200"
            style={inputStyle}
          />
        </div>

        <div>
          <label htmlFor="reference" style={labelStyle}>
            Transaction Reference
          </label>
          <input
            id="reference"
            type="text"
            value={referenceNumber}
            onChange={(e) => setReferenceNumber(e.target.value)}
            disabled={!isOpen || submitting}
            placeholder="e.g. FT2612281234"
            style={inputStyle}
          />
        </div>
      </div>

      <div>
        <label htmlFor="receipt" style={labelStyle}>
          Receipt Upload
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*"
          onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
          disabled={!isOpen || submitting}
          style={{
            ...inputStyle,
            padding: "8px",
            fontSize: "0.875rem",
            cursor: !isOpen || submitting ? "not-allowed" : "pointer",
          }}
        />
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: "8px",
          fontSize: "0.9rem",
          color: "#374151",
          cursor: !isOpen || submitting ? "not-allowed" : "pointer",
        }}
      >
        <input
          type="checkbox"
          checked={isAnonymous}
          onChange={(e) => setIsAnonymous(e.target.checked)}
          disabled={!isOpen || submitting}
          style={{ width: "16px", height: "16px", accentColor: "#0F172A" }}
        />
        {tPledge.anonymous}
      </label>

      {error && (
        <div
          role="alert"
          style={{
            padding: "10px 12px",
            borderRadius: "8px",
            backgroundColor: "#fef2f2",
            border: "1px solid #fecaca",
            color: "#991b1b",
            fontSize: "0.875rem",
          }}
        >
          {error}
        </div>
      )}

      {successMsg && (
        <div
          role="status"
          style={{
            padding: "10px 12px",
            borderRadius: "8px",
            backgroundColor: "#f0fdf4",
            border: "1px solid #bbf7d0",
            color: "#D97706",
            fontSize: "0.875rem",
          }}
        >
          {successMsg}
        </div>
      )}

      <button
        type="submit"
        disabled={!isOpen || submitting}
        style={{
          width: "100%",
          backgroundColor: !isOpen || submitting ? "#9ca3af" : "#0F172A",
          color: "#ffffff",
          border: "none",
          borderRadius: "8px",
          padding: "11px 16px",
          cursor: !isOpen || submitting ? "not-allowed" : "pointer",
          fontWeight: 600,
          fontSize: "0.95rem",
          transition: "background-color 0.2s ease",
        }}
      >
        {submitting ? "Submitting..." : "Submit Pledge"}
      </button>
    </form>
  );
}
