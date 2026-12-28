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

  return (
    <section style={{ marginTop: 24, display: "grid", gap: 20 }}>
      <h2>Admin Verification (Group 4)</h2>

      {banner && (
        <div
          role="alert"
          style={{
            padding: 12,
            borderRadius: 6,
            border: "1px solid",
            borderColor: banner.type === "error" ? "#c62828" : "#2e7d32",
          }}
        >
          {banner.text}
        </div>
      )}

      {!token ? (
        <form onSubmit={handleLogin} style={{ display: "grid", gap: 10, maxWidth: 360 }}>
          <label>
            Admin Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          <button type="submit" disabled={busyKey === "login"}>
            {busyKey === "login" ? "Signing in..." : "Admin Login"}
          </button>
        </form>
      ) : (
        <>
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <button type="button" onClick={() => loadAdminData(token)} disabled={busyKey !== null}>
              Refresh Queue
            </button>
            <button type="button" onClick={handleLogout}>
              Log Out
            </button>
          </div>

          <div>
            <h3>Campaign Delivery Controls</h3>
            {campaigns.map((c) => (
              <div key={c.id} style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 8 }}>
                <span>
                  #{c.id} {c.title}: {c.verified_amount}/{c.target_amount} ETB —{" "}
                  <strong>{formatCampaignStatus(c.status)}</strong>
                </span>
                <button
                  type="button"
                  disabled={c.status !== "closed" || busyKey === `deliver-${c.id}`}
                  onClick={() => handleDeliver(c.id)}
                >
                  {c.status === "delivered" ? "Delivered / Confirmed" : "Mark Delivered"}
                </button>
              </div>
            ))}
          </div>

          <div>
            <h3>Pending Pledges (Oldest First)</h3>
            {pledges.length === 0 ? (
              <p>No pending pledges.</p>
            ) : (
              pledges.map((pledge) => {
                const canApprove = pledge.campaign_status === "open";
                const isBusy = busyKey === `pledge-${pledge.id}`;
                return (
                  <div
                    key={pledge.id}
                    style={{ border: "1px solid #ccc", padding: 12, borderRadius: 6, marginBottom: 12 }}
                  >
                    <div>
                      <strong>Pledge #{pledge.id}</strong> — Campaign #{pledge.campaign_id} (
                      {pledge.campaign_status})
                    </div>
                    <div>
                      Amount: {pledge.amount} ETB | Ref: <code>{pledge.reference_number}</code> |
                      Anonymous: {pledge.is_anonymous ? "yes" : "no"}
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
                      <button
                        type="button"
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
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleReview(pledge.id, "reject")}
                      >
                        Reject
                      </button>
                    </div>
                    {activeReceiptId === pledge.id && (
                      <div style={{ marginTop: 10 }}>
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
