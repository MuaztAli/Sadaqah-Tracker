import { useState, type FormEvent } from "react";
import type { Campaign } from "../types/api";
import { submitPledge } from "../services/api";

interface PledgeFormProps {
  campaign: Campaign;
  onSuccess?: () => void;
}

export function PledgeForm({ campaign, onSuccess }: PledgeFormProps) {
  const [amount, setAmount] = useState("");
  const [referenceNumber, setReferenceNumber] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(true);
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const isOpen = campaign.status === "open";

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

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        border: "1px solid #d1d5db",
        borderRadius: "10px",
        padding: "16px",
        backgroundColor: "#f9fafb",
      }}
    >
      <h3 style={{ marginTop: 0 }}>Pledge to: {campaign.title}</h3>

      {!isOpen && (
        <p style={{ color: "#b45309", fontWeight: 600 }}>
          Campaign is {campaign.status}. New pledges are disabled.
        </p>
      )}

      <div style={{ marginBottom: "12px" }}>
        <label htmlFor="amount" style={{ display: "block", marginBottom: "4px" }}>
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
          style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label
          htmlFor="reference"
          style={{ display: "block", marginBottom: "4px" }}
        >
          Transaction Reference (e.g. FT...)
        </label>
        <input
          id="reference"
          type="text"
          value={referenceNumber}
          onChange={(e) => setReferenceNumber(e.target.value)}
          disabled={!isOpen || submitting}
          placeholder="e.g. FT2612281234"
          style={{ width: "100%", padding: "8px", boxSizing: "border-box" }}
        />
      </div>

      <div style={{ marginBottom: "12px" }}>
        <label htmlFor="receipt" style={{ display: "block", marginBottom: "4px" }}>
          Receipt Image
        </label>
        <input
          id="receipt"
          type="file"
          accept="image/*"
          onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
          disabled={!isOpen || submitting}
        />
      </div>

      <div style={{ marginBottom: "14px" }}>
        <label style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            disabled={!isOpen || submitting}
          />
          Keep my donation anonymous
        </label>
      </div>

      {error && (
        <p style={{ color: "#b91c1c", marginBottom: "10px" }}>{error}</p>
      )}
      {successMsg && (
        <p style={{ color: "#15803d", marginBottom: "10px" }}>{successMsg}</p>
      )}

      <button
        type="submit"
        disabled={!isOpen || submitting}
        style={{
          backgroundColor: !isOpen || submitting ? "#9ca3af" : "#0f766e",
          color: "#ffffff",
          border: "none",
          borderRadius: "6px",
          padding: "10px 16px",
          cursor: !isOpen || submitting ? "not-allowed" : "pointer",
          fontWeight: 600,
        }}
      >
        {submitting ? "Submitting..." : "Submit Pledge"}
      </button>
    </form>
  );
}
