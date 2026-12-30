import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  adminLogin,
  getCampaigns,
  getPendingPledges,
  markCampaignDelivered,
  reviewPledge,
} from "../src/services/api";
import type { Campaign, CampaignStatus, Pledge } from "../src/types/api";
import { ProtectedReceiptImage } from "./ProtectedReceiptImage";

const TOKEN_STORAGE_KEY = "sadaqah_admin_token";

export function formatCampaignStatus(status: CampaignStatus): string {
  return status === "delivered" ? "Delivered / Confirmed" : status;
}

function getErrorInfo(err: unknown, fallback: string): { status?: number; text: string } {
  if (err && typeof err === "object") {
    const record = err as { status?: number; code?: string; message?: string };
    const text =
      record.code && record.message
        ? `${record.code}: ${record.message}`
        : record.message || fallback;
    return record.status !== undefined ? { status: record.status, text } : { text };
  }
  return { text: fallback };
}

export function AdminVerificationPanel() {
  const [token, setToken] = useState<string>(() => sessionStorage.getItem(TOKEN_STORAGE_KEY) || "");
  const [email, setEmail] = useState("admin@sadaqah.ju");
  const [password, setPassword] = useState("");
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pledges, setPledges] = useState<Pledge[]>([]);
  const [activeReceiptId, setActiveReceiptId] = useState<number | null>(null);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [banner, setBanner] = useState<{ type: "error" | "info"; text: string } | null>(null);

  const loadAdminData = useCallback(async (authToken: string) => {
    const [campaignsRes, pledgesRes] = await Promise.all([
      getCampaigns(),
      getPendingPledges(authToken),
    ]);
    setCampaigns(campaignsRes.campaigns);
    setPledges(pledgesRes.pledges);
  }, []);

  useEffect(() => {
    if (!token) return;
    loadAdminData(token).catch((err: unknown) => {
      const info = getErrorInfo(err, "Failed to load admin data.");
      if (info.status === 401) {
        sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken("");
        setBanner({ type: "error", text: "Session expired or invalid token. Please log in again." });
      } else {
        setBanner({ type: "error", text: info.text });
      }
    });
  }, [token, loadAdminData]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setBusyKey("login");
    setBanner(null);
    try {
      const res = await adminLogin(email.trim(), password);
      sessionStorage.setItem(TOKEN_STORAGE_KEY, res.token);
      setToken(res.token);
      setPassword("");
      setBanner({ type: "info", text: `Signed in as ${res.admin.name} (${res.admin.role}).` });
    } catch (err: unknown) {
      const info = getErrorInfo(err, "Login failed.");
      setBanner({ type: "error", text: info.text });
    } finally {
      setBusyKey(null);
    }
  }

  function handleLogout() {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken("");
    setPledges([]);
    setActiveReceiptId(null);
    setBanner({ type: "info", text: "Signed out." });
  }

  async function handleReview(pledgeId: number, action: "approve" | "reject") {
    if (!token) return;
    setBusyKey(`pledge-${pledgeId}`);
    setBanner(null);
    try {
      const res = await reviewPledge(pledgeId, action, token);
      await loadAdminData(token);
      setActiveReceiptId((prev) => (prev === pledgeId ? null : prev));
      setBanner({
        type: "info",
        text: `Pledge #${pledgeId} ${res.pledge.status}. Campaign #${res.campaign.id} is now ${res.campaign.verified_amount}/${res.campaign.target_amount} ETB (${formatCampaignStatus(res.campaign.status)}).`,
      });
    } catch (err: unknown) {
      const info = getErrorInfo(err, "Could not review pledge.");
      setBanner({ type: "error", text: info.text });
    } finally {
      setBusyKey(null);
    }
  }

  async function handleDeliver(campaignId: number) {
    if (!token) return;
    setBusyKey(`deliver-${campaignId}`);
    setBanner(null);
    try {
      await markCampaignDelivered(campaignId, token);
      await loadAdminData(token);
      setBanner({
        type: "info",
        text: `Campaign #${campaignId} marked as Delivered / Confirmed.`,
      });
    } catch (err: unknown) {
      const info = getErrorInfo(err, "Could not mark campaign delivered.");
      setBanner({ type: "error", text: info.text });
    } finally {
      setBusyKey(null);
    }
  }

  const totalVerified = campaigns.reduce((sum, c) => sum + c.verified_amount, 0);
  const deliveredCount = campaigns.filter((c) => c.status === "delivered").length;

  const cardStyle: React.CSSProperties = {
    backgroundColor: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "16px",
    boxShadow: "0 1px 2px rgba(0, 0, 0, 0.03)",
  };

  const primaryBtn: React.CSSProperties = {
    padding: "8px 14px",
    borderRadius: "6px",
    border: "none",
    backgroundColor: "#0f766e",
    color: "#ffffff",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.9rem",
  };

  const secondaryBtn: React.CSSProperties = {
    padding: "8px 14px",
    borderRadius: "6px",
    border: "1px solid #d1d5db",
    backgroundColor: "#ffffff",
    color: "#374151",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.9rem",
  };

  return (
    <section
      style={{
        maxWidth: "1000px",
        margin: "0 auto",
        padding: "8px 0",
        display: "grid",
        gap: "20px",
        boxSizing: "border-box",
      }}
    >
      <header style={{ display: "flex", flexWrap: "wrap", gap: "12px", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ margin: "0 0 4px", fontSize: "clamp(1.35rem, 3.5vw, 1.75rem)", color: "#111827" }}>
            Admin Verification Dashboard
          </h2>
          <p style={{ margin: 0, color: "#4b5563", fontSize: "0.95rem" }}>
            Live Pledge Review &amp; Campaign Delivery (Group 4)
          </p>
        </div>
        {token && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <button type="button" style={secondaryBtn} onClick={() => loadAdminData(token)} disabled={busyKey !== null}>
              Refresh Queue
            </button>
            <button type="button" style={{ ...secondaryBtn, color: "#b91c1c", borderColor: "#fecaca" }} onClick={handleLogout}>
              Log Out
            </button>
          </div>
        )}
      </header>

      {banner && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            borderRadius: "8px",
            border: "1px solid",
            fontSize: "0.95rem",
            backgroundColor: banner.type === "error" ? "#fef2f2" : "#f0fdf4",
            borderColor: banner.type === "error" ? "#fecaca" : "#bbf7d0",
            color: banner.type === "error" ? "#991b1b" : "#166534",
          }}
        >
          {banner.text}
        </div>
      )}

      {!token ? (
        <form
          onSubmit={handleLogin}
          style={{
            ...cardStyle,
            display: "grid",
            gap: "14px",
            maxWidth: "400px",
            width: "100%",
            boxSizing: "border-box",
          }}
        >
          <h3 style={{ margin: 0, fontSize: "1.1rem", color: "#111827" }}>Admin Sign In</h3>
          <label style={{ display: "grid", gap: "6px", fontSize: "0.9rem", fontWeight: 500, color: "#374151" }}>
            Admin Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "0.95rem",
              }}
            />
          </label>
          <label style={{ display: "grid", gap: "6px", fontSize: "0.9rem", fontWeight: 500, color: "#374151" }}>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                padding: "10px 12px",
                borderRadius: "6px",
                border: "1px solid #d1d5db",
                fontSize: "0.95rem",
              }}
            />
          </label>
          <button
            type="submit"
            disabled={busyKey === "login"}
            style={{ ...primaryBtn, padding: "10px 16px", opacity: busyKey === "login" ? 0.7 : 1 }}
          >
            {busyKey === "login" ? "Signing in..." : "Admin Login"}
          </button>
        </form>
      ) : (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "12px",
            }}
          >
            <div style={cardStyle}>
              <div style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "4px" }}>Total Verified</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#111827" }}>
                {totalVerified.toLocaleString()} ETB
              </div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "4px" }}>Pending</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#111827" }}>
                {pledges.length} {pledges.length === 1 ? "pledge" : "pledges"}
              </div>
            </div>
            <div style={cardStyle}>
              <div style={{ fontSize: "0.8rem", color: "#6b7280", marginBottom: "4px" }}>Status</div>
              <div style={{ fontSize: "1.25rem", fontWeight: 700, color: "#0f766e" }}>
                {deliveredCount} Delivered
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            <h3 style={{ margin: 0, fontSize: "1.1rem", color: "#1f2937" }}>Campaign Delivery Controls</h3>
            {campaigns.length === 0 ? (
              <div style={{ ...cardStyle, color: "#6b7280" }}>No campaigns loaded yet.</div>
            ) : (
              campaigns.map((c) => {
                const isDelivered = c.status === "delivered";
                const canDeliver = c.status === "closed" && busyKey !== `deliver-${c.id}`;
                return (
                  <div
                    key={c.id}
                    style={{
                      ...cardStyle,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "12px",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, color: "#111827", marginBottom: "4px" }}>
                        #{c.id} {c.title}
                      </div>
                      <div style={{ fontSize: "0.875rem", color: "#4b5563" }}>
                        Goal: {c.verified_amount.toLocaleString()} / {c.target_amount.toLocaleString()} ETB
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "999px",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          textTransform: "uppercase",
                          backgroundColor: isDelivered ? "#d1fae5" : "#e5e7eb",
                          color: isDelivered ? "#065f46" : "#374151",
                        }}
                      >
                        {formatCampaignStatus(c.status)}
                      </span>
                      <button
                        type="button"
                        disabled={!canDeliver}
                        onClick={() => handleDeliver(c.id)}
                        style={{
                          ...primaryBtn,
                          backgroundColor: isDelivered ? "#6ee7b7" : canDeliver ? "#0f766e" : "#d1d5db",
                          color: isDelivered ? "#065f46" : "#ffffff",
                          cursor: canDeliver ? "pointer" : "not-allowed",
                        }}
                      >
                        {isDelivered ? "Marked Delivered" : "Mark Delivered"}
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div style={{ display: "grid", gap: "10px" }}>
            <h3 style={{ margin: 0, fontSize: "1.1rem", color: "#1f2937" }}>Pending Pledges (Oldest First)</h3>
            {pledges.length === 0 ? (
              <div style={{ ...cardStyle, color: "#065f46", backgroundColor: "#f0fdf4", borderColor: "#bbf7d0" }}>
                <strong>All caught up!</strong> No pending pledges remaining to review.
              </div>
            ) : (
              pledges.map((pledge) => {
                const canApprove = pledge.campaign_status === "open";
                const isBusy = busyKey === `pledge-${pledge.id}`;
                return (
                  <div key={pledge.id} style={cardStyle}>
                    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "8px", marginBottom: "6px" }}>
                      <strong style={{ color: "#111827" }}>
                        Pledge #{pledge.id} — Campaign #{pledge.campaign_id}
                      </strong>
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: "999px",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          backgroundColor: "#f3f4f6",
                          color: "#374151",
                        }}
                      >
                        {pledge.campaign_status}
                      </span>
                    </div>
                    <div style={{ fontSize: "0.9rem", color: "#4b5563", marginBottom: "12px" }}>
                      Amount: <strong>{pledge.amount.toLocaleString()} ETB</strong> | Ref:{" "}
                      <code style={{ backgroundColor: "#f3f4f6", padding: "2px 6px", borderRadius: "4px" }}>
                        {pledge.reference_number}
                      </code>{" "}
                      | Anonymous: {pledge.is_anonymous ? "yes" : "no"}
                    </div>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                      <button
                        type="button"
                        style={secondaryBtn}
                        onClick={() =>
                          setActiveReceiptId((prev) => (prev === pledge.id ? null : pledge.id))
                        }
                      >
                        {activeReceiptId === pledge.id ? "Hide Receipt" : "View Receipt"}
                      </button>
                      <button
                        type="button"
                        disabled={!canApprove || isBusy}
                        title={!canApprove ? "Campaign is not open; only reject is allowed." : undefined}
                        onClick={() => handleReview(pledge.id, "approve")}
                        style={{
                          ...primaryBtn,
                          opacity: !canApprove || isBusy ? 0.5 : 1,
                          cursor: !canApprove || isBusy ? "not-allowed" : "pointer",
                        }}
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(pledge.id, "reject")}
                        style={{
                          ...secondaryBtn,
                          color: "#b91c1c",
                          borderColor: "#fecaca",
                          opacity: isBusy ? 0.5 : 1,
                        }}
                      >
                        Reject
                      </button>
                    </div>
                    {activeReceiptId === pledge.id && (
                      <div style={{ marginTop: "12px" }}>
                        <ProtectedReceiptImage
                          receiptUrl={pledge.receipt_url}
                          token={token}
                          alt={`Receipt for pledge ${pledge.id}`}
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </>
      )}
    </section>
  );
}