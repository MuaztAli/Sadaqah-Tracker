import React, { useEffect, useState } from "react";
import { ProtectedReceiptImage } from "./ProtectedReceiptImage";

const API_BASE = (import.meta as any).env?.VITE_API_URL || "http://localhost:8000";

interface Campaign {
  id: number;
  title: string;
  category: string;
  target_amount: number;
  verified_amount: number;
  status: string;
  description?: string | null;
  account_info?: string | null;
  photo_url?: string | null;
}

interface PendingPledge {
  id: number;
  campaign_id: number;
  amount: number;
  reference_number: string;
  receipt_url: string;
  is_anonymous: number;
  campaign_status?: string;
}

interface HelpRequest {
  id: number;
  category: string;
  description: string;
  contact_info: string;
  keep_private: number;
  status: string;
  created_at: string;
}

export const AdminVerificationPanel: React.FC<{ language?: string }> = ({ language = "en" }) => {
  const adminLang = (typeof language === "string" ? language : "en").toLowerCase();
  const tAdmin = {
    title: adminLang === "om" ? "Daashboordii Mirkaneessa Bulchiinsaa" : adminLang === "am" ? "የአስተዳዳሪ ማረጋገጫ ዳሽቦርድ" : "Admin Verification Dashboard",
    subtitle: adminLang === "om" ? "Duula haaraa maxxansaa, odeeffannoo gulaalaa, waadaa mirkaneessaa, fi gahumsa galmeessaa." : adminLang === "am" ? "አዲስ ዘመቻ ይለጥፉ፣ ዝርዝሮችን ያስተካክሉ፣ ቃል ኪዳኖችን ያረጋግጡ፣ እና መድረሱን ይመዝግቡ።" : "Post new campaigns, edit details, verify pledges, and mark deliveries.",
    refresh: adminLang === "om" ? "Haaromsuu" : adminLang === "am" ? "አድስ" : "Refresh Queue",
    logout: adminLang === "om" ? "Bahi" : adminLang === "am" ? "ውጣ" : "Log Out",
    totalVerified: adminLang === "om" ? "Waliigala Mirkanaa'e" : adminLang === "am" ? "ጠቅላላ የተረጋገጠ" : "Total Verified",
    pending: adminLang === "om" ? "Eegaa Jira" : adminLang === "am" ? "በመጠባበቅ ላይ" : "Pending",
    delivered: adminLang === "om" ? "Gahumsa Argatan" : adminLang === "am" ? "የተሰራጩ" : "Delivered",
    postCampaign: adminLang === "om" ? "Duula Haaraa Maxxansi" : adminLang === "am" ? "አዲስ ዘመቻ ልጠፍ" : "Post New Campaign",
  };

  const [token, setToken] = useState<string>(() => localStorage.getItem("admin_token") || "");
  const [email, setEmail] = useState("admin@sadaqah.ju");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [pending, setPending] = useState<PendingPledge[]>([]);
  const [helpRequests, setHelpRequests] = useState<HelpRequest[]>([]);
  const [history, setHistory] = useState<{ id: number; action: string; target_type: string; target_id: number; details: string; created_at: string }[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  // Create campaign form
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("medical");
  const [newTarget, setNewTarget] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newAccountName, setNewAccountName] = useState("");
  const [newAccount, setNewAccount] = useState("");
  const [newPhoto, setNewPhoto] = useState("");

  // Edit campaign state
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editDesc, setEditDesc] = useState("");
  const [editAccountName, setEditAccountName] = useState("");
  const [editAccount, setEditAccount] = useState("");
  const [editPhoto, setEditPhoto] = useState("");

  // Reject reason state
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [rejectReason, setRejectReason] = useState("Unclear / blurry receipt");
  const [customReason, setCustomReason] = useState("");

  const loadData = async (activeToken = token) => {
    try {
      const cRes = await fetch(`${API_BASE}/api/campaigns`);
      const cData = await cRes.json();
      setCampaigns(Array.isArray(cData) ? cData : cData.campaigns || cData.data || []);

      if (activeToken) {
        try {
          const histRes = await fetch(`${API_BASE}/api/admin/history`, {
            headers: { Authorization: `Bearer ${activeToken}` },
          });
          if (histRes.ok) {
            const hd = await histRes.json();
            setHistory(hd.history || []);
          }
          const hrRes = await fetch(`${API_BASE}/api/admin/help-requests`, {
            headers: { Authorization: `Bearer ${activeToken}` },
          });
          if (hrRes.ok) {
            const hrData = await hrRes.json();
            setHelpRequests(hrData.help_requests || []);
          }
        } catch {}

        const pRes = await fetch(`${API_BASE}/api/admin/pledges?status=pending`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        });
        if (pRes.status === 401) {
          localStorage.removeItem("admin_token");
          setToken("");
          return;
        }
        const pData = await pRes.json();
        setPending(Array.isArray(pData) ? pData : pData.pledges || pData.data || []);
      }
    } catch {
      setMessage("Could not reach backend on http://localhost:8000.");
    }
  };

  useEffect(() => {
    if (token) loadData(token);
  }, [token]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    try {
      const res = await fetch(`${API_BASE}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data?.error?.message || "Invalid credentials.");
        return;
      }
      const t = data.token || data.access_token || "";
      localStorage.setItem("admin_token", t);
      setToken(t);
    } catch {
      setLoginError("Failed to connect to backend.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    setToken("");
  };

  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    const targetNum = parseInt(newTarget, 10);
    if (!newTitle.trim() || !targetNum || targetNum <= 0) {
      setMessage("Please enter a valid title and positive goal amount.");
      return;
    }
    const res = await fetch(`${API_BASE}/api/admin/campaigns`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        title: newTitle.trim(),
        category: newCategory,
        target_amount: targetNum,
        description: newDesc.trim(),
        account_info: newAccountName.trim() ? `${newAccountName.trim()} — ${newAccount.trim()}` : newAccount.trim(),
        photo_url: newPhoto.trim(),
      }),
    });
    if (res.ok) {
      setNewTitle("");
      setNewTarget("");
      setNewDesc("");
      setNewAccountName("");
      setNewAccount("");
      setNewPhoto("");
      setMessage("New campaign posted!");
      loadData();
    } else {
      const d = await res.json().catch(() => ({}));
      setMessage(d?.error?.message || "Could not create campaign.");
    }
  };

  const startEdit = (c: Campaign) => {
    setEditingId(c.id);
    setEditDesc(c.description || "");
    const rawAcct = c.account_info || "";
    const parts = rawAcct.split(" — ");
    if (parts.length > 1) {
      setEditAccountName((parts[0] ?? "").trim());
      setEditAccount(parts.slice(1).join(" — ").trim());
    } else {
      setEditAccountName("");
      setEditAccount(rawAcct);
    }
    setEditPhoto(c.photo_url || "");
  };

  const handleSaveEdit = async (id: number) => {
    const res = await fetch(`${API_BASE}/api/admin/campaigns/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        description: editDesc.trim(),
        account_info: editAccountName.trim() ? `${editAccountName.trim()} — ${editAccount.trim()}` : editAccount.trim(),
        photo_url: editPhoto.trim(),
      }),
    });
    if (res.ok) {
      setEditingId(null);
      setMessage("Campaign updated!");
      loadData();
    } else {
      setMessage("Failed to update campaign.");
    }
  };

  const handleDeliver = async (id: number) => {
    const res = await fetch(`${API_BASE}/api/admin/campaigns/${id}/deliver`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setMessage("Campaign marked as delivered.");
      loadData();
    }
  };

  const handleApprove = async (id: number) => {
    const res = await fetch(`${API_BASE}/api/admin/pledges/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "approve" }),
    });
    if (res.ok) {
      setMessage(`Pledge #${id} approved.`);
      loadData();
    }
  };

  const handleConfirmReject = async (id: number) => {
    const reason = rejectReason === "Other" ? customReason.trim() : rejectReason;
    const res = await fetch(`${API_BASE}/api/admin/pledges/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "reject", reason }),
    });
    if (res.ok) {
      setRejectingId(null);
      setCustomReason("");
      setMessage(`Pledge #${id} rejected.`);
      loadData();
    }
  };

  if (!token) {
    return (
      <div style={{ maxWidth: "400px", margin: "40px auto", background: "#fff", padding: "24px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
        <h2 style={{ marginTop: 0, color: "#0f766e" }}>Admin Sign In</h2>
        <form onSubmit={handleLogin} style={{ display: "grid", gap: "12px" }}>
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" style={{ padding: "9px 12px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          {loginError && <div style={{ color: "#b91c1c", fontSize: "0.88rem" }}>{loginError}</div>}
          <button type="submit" style={{ background: "#0f766e", color: "#fff", border: "none", padding: "10px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>Log In</button>
        </form>
      </div>
    );
  }

  const totalVerified = campaigns.reduce((s, c) => s + (c.verified_amount || 0), 0);
  const deliveredCount = campaigns.filter((c) => c.status === "delivered").length;

  return (
    <div style={{ display: "grid", gap: "18px" }}>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", fontSize: "0.85rem", fontWeight: 600 }}>
        <button type="button" onClick={() => document.getElementById("admin-campaigns")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ background: "#f0fdfa", color: "#0f766e", border: "1px solid #99f6e4", padding: "5px 12px", borderRadius: "999px", cursor: "pointer", font: "inherit" }}>{campaigns.length} Campaigns</button>
        <button type="button" onClick={() => document.getElementById("admin-help-requests")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe", padding: "5px 12px", borderRadius: "999px", cursor: "pointer", font: "inherit" }}>{helpRequests.length} Help Requests</button>
        <button type="button" onClick={() => document.getElementById("admin-pending-pledges")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ background: "#fef3c7", color: "#92400e", border: "1px solid #fde68a", padding: "5px 12px", borderRadius: "999px", cursor: "pointer", font: "inherit" }}>{pending.length} Pending Pledges</button>
        <button type="button" onClick={() => document.getElementById("admin-campaigns")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ background: "#ecfdf5", color: "#065f46", border: "1px solid #a7f3d0", padding: "5px 12px", borderRadius: "999px", cursor: "pointer", font: "inherit" }}>{deliveredCount} Delivered</button>
        <button type="button" onClick={() => document.getElementById("admin-history")?.scrollIntoView({ behavior: "smooth", block: "start" })} style={{ background: "#f8fafc", color: "#0f172a", border: "1px solid #cbd5e1", padding: "5px 12px", borderRadius: "999px", cursor: "pointer", font: "inherit" }}>{totalVerified.toLocaleString()} ETB Verified</button>
      </div>
      <div style={{ background: "#0f766e", color: "#fff", borderRadius: "14px", padding: "18px 22px", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <h2 style={{ margin: 0 }}>{tAdmin.title}</h2>
          <div style={{ fontSize: "0.88rem", opacity: 0.9 }}>{tAdmin.subtitle}</div>
        </div>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => loadData()} style={{ background: "#fff", color: "#0f766e", border: "none", padding: "7px 12px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>{tAdmin.refresh}</button>
          <button onClick={handleLogout} style={{ background: "rgba(255,255,255,0.2)", color: "#fff", border: "1px solid rgba(255,255,255,0.4)", padding: "7px 12px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>{tAdmin.logout}</button>
        </div>
      </div>

      {message && (
        <div style={{ background: "#f0fdfa", border: "1px solid #99f6e4", color: "#0f766e", padding: "10px 14px", borderRadius: "8px", fontWeight: 600 }}>
          {message}
        </div>
      )}

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "12px" }}>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
          <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>{tAdmin.totalVerified}</div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700, color: "#0f766e" }}>{totalVerified.toLocaleString()} ETB</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
          <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>Pending</div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{pending.length} pledges</div>
        </div>
        <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
          <div style={{ fontSize: "0.75rem", color: "#64748b", fontWeight: 700 }}>Delivered</div>
          <div style={{ fontSize: "1.2rem", fontWeight: 700 }}>{deliveredCount}</div>
        </div>
      </div>

      {/* POST NEW CAMPAIGN */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px" }}>
        <h3 style={{ marginTop: 0, color: "#0f766e" }}>{tAdmin.postCampaign}</h3>
        <form onSubmit={handleCreateCampaign} style={{ display: "grid", gap: "10px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 200px), 1fr))", gap: "10px" }}>
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Campaign title" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }}>
              <option value="medical">medical</option>
              <option value="food">food</option>
              <option value="transport">transport</option>
              <option value="other">other</option>
            </select>
            <input type="number" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="Goal (ETB)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          </div>
          <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Why is this needed? (Short story for donors)" rows={3} style={{ width: "100%", minWidth: 0, minHeight: "64px", lineHeight: 1.4, resize: "vertical", boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          <input value={newAccountName} onChange={(e) => setNewAccountName(e.target.value)} placeholder="Account holder name (e.g., Abebe Kebede)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          <input value={newAccount} onChange={(e) => setNewAccount(e.target.value)} placeholder="Receiving Account (e.g., CBE: 1000123456789 / Telebirr: 09...)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  if (typeof reader.result === "string") setNewPhoto(reader.result);
                };
                reader.readAsDataURL(file);
              }}
              style={{ width: "100%", fontSize: "13px" }}
            />
            <input value={newPhoto} onChange={(e) => setNewPhoto(e.target.value)} placeholder="Or paste optional photo URL (saved permanently)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px 10px", borderRadius: "8px", border: "1px solid #cbd5e1" }} />
            {newPhoto && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <img src={newPhoto} alt="Preview" style={{ width: "56px", height: "56px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                <button type="button" onClick={() => setNewPhoto("")} style={{ padding: "4px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: "12px" }}>
                  Remove
                </button>
              </div>
            )}
          </div>
          <button type="submit" style={{ width: "fit-content", background: "#0f766e", color: "#fff", border: "none", padding: "9px 16px", borderRadius: "8px", fontWeight: 600, cursor: "pointer" }}>
            Post Campaign
          </button>
        </form>
      </div>

      {/* CAMPAIGNS LIST WITH EDIT & DELIVER */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px", display: "grid", gap: "12px" }}>
        <h3 id="admin-campaigns" style={{ margin: 0, scrollMarginTop: "80px" }}>Campaign Controls (Edit & Mark Delivered)</h3>
        {campaigns.map((c) => (
          <div key={c.id} style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px", display: "grid", gap: "8px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
              <div>
                <strong>#{c.id} {c.title}</strong>
                <div style={{ fontSize: "0.84rem", color: "#64748b" }}>
                  Goal: {c.verified_amount.toLocaleString()} / {c.target_amount.toLocaleString()} ETB · Status: <strong>{c.status.toUpperCase()}</strong>
                </div>
              </div>
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button
                  onClick={() => {
                    const url = `${window.location.origin}/?campaign=${c.id}`;
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                      navigator.clipboard.writeText(url).then(() => setMessage(`Copied link for Campaign #${c.id}!`));
                    }
                  }}
                  style={{ background: "#e0f2fe", color: "#0369a1", border: "none", padding: "6px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}
                >
                  Copy Link
                </button>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(`${window.location.origin}/?campaign=${c.id}`)}&text=${encodeURIComponent(`Support "${c.title}" on Sadaqah Tracker (Goal: ${c.target_amount.toLocaleString()} ETB)`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ background: "#0088cc", color: "#fff", textDecoration: "none", padding: "6px 12px", borderRadius: "6px", fontWeight: 600, display: "inline-block" }}
                >
                  Telegram
                </a>
                <button onClick={() => startEdit(c)} style={{ background: "#e2e8f0", border: "none", padding: "6px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>
                  Edit Details
                </button>
                {c.status !== "delivered" ? (
                  <button onClick={() => { if (window.confirm(`Are you sure you want to mark "${c.title}" as delivered? This updates the public status.`)) handleDeliver(c.id); }} style={{ background: "#0f766e", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>
                    Mark Delivered
                  </button>
                ) : (
                  <span style={{ background: "#ccfbf1", color: "#0f766e", padding: "6px 12px", borderRadius: "6px", fontSize: "0.82rem", fontWeight: 700 }}>Delivered</span>
                )}
              </div>
            </div>

            {editingId === c.id && (
              <div style={{ display: "grid", gap: "8px", background: "#f8fafc", padding: "12px", borderRadius: "8px", marginTop: "6px" }}>
                <textarea value={editDesc} onChange={(e) => setEditDesc(e.target.value)} placeholder="Why is this needed?" rows={3} style={{ width: "100%", minWidth: 0, minHeight: "64px", lineHeight: 1.4, resize: "vertical", boxSizing: "border-box", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                <input value={editAccountName} onChange={(e) => setEditAccountName(e.target.value)} placeholder="Account holder name (e.g., Abebe Kebede)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                <input value={editAccount} onChange={(e) => setEditAccount(e.target.value)} placeholder="Receiving account details (CBE / Telebirr)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () => {
                        if (typeof reader.result === "string") setEditPhoto(reader.result);
                      };
                      reader.readAsDataURL(file);
                    }}
                    style={{ width: "100%", fontSize: "13px" }}
                  />
                  <input value={editPhoto} onChange={(e) => setEditPhoto(e.target.value)} placeholder="Or paste optional photo URL (saved permanently)" style={{ width: "100%", minWidth: 0, boxSizing: "border-box", padding: "8px", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                  {editPhoto && (
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <img src={editPhoto} alt="Preview" style={{ width: "56px", height: "56px", objectFit: "cover", borderRadius: "6px", border: "1px solid #cbd5e1" }} />
                      <button type="button" onClick={() => setEditPhoto("")} style={{ padding: "4px 8px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#fff", cursor: "pointer", fontSize: "12px" }}>
                        Remove
                      </button>
                    </div>
                  )}
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button onClick={() => handleSaveEdit(c.id)} style={{ background: "#0f766e", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>Save Changes</button>
                  <button onClick={() => setEditingId(null)} style={{ background: "#e2e8f0", border: "none", padding: "7px 14px", borderRadius: "6px", cursor: "pointer" }}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* PENDING PLEDGES */}
      <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "18px", display: "grid", gap: "12px" }}>
        <div style={{ marginBottom: "18px", paddingBottom: "14px", borderBottom: "1px solid #e2e8f0" }}>
          <h3 id="admin-help-requests" style={{ margin: "0 0 10px", color: "#0f172a", scrollMarginTop: "80px" }}>
            Private Help Requests ({helpRequests.length})
          </h3>
          {helpRequests.length === 0 ? (
            <div style={{ color: "#64748b", fontSize: "0.9rem" }}>
              No help requests yet.
            </div>
          ) : (
            <div style={{ display: "grid", gap: "10px" }}>
              {helpRequests.map((hr) => (
                <div
                  key={hr.id}
                  style={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "12px",
                    background: "#f8fafc",
                  }}
                >
                  <div style={{ fontWeight: 700, color: "#0f172a", marginBottom: "4px" }}>
                    #{hr.id} · {hr.category} {hr.keep_private ? "· Private" : ""}
                  </div>
                  <div style={{ fontSize: "0.9rem", color: "#334155", marginBottom: "6px", whiteSpace: "pre-line" }}>
                    {hr.description}
                  </div>
                  <div style={{ fontSize: "0.85rem", color: "#0f766e", fontWeight: 600, marginBottom: "8px" }}>
                    Contact: {hr.contact_info}
                  </div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {(() => {
                      const raw = hr.contact_info.trim();
                      const isPhone = /^\+?\d[\d\s-]{6,}$/.test(raw);
                      const href = isPhone
                        ? `tel:${raw.replace(/[\s-]/g, "")}`
                        : `https://t.me/${raw.replace(/^@+/, "")}`;
                      return (
                        <a
                          href={href}
                          target={isPhone ? undefined : "_blank"}
                          rel={isPhone ? undefined : "noopener noreferrer"}
                          style={{
                            background: "#0284c7",
                            color: "#fff",
                            padding: "6px 10px",
                            borderRadius: "6px",
                            fontSize: "0.8rem",
                            fontWeight: 600,
                            textDecoration: "none",
                          }}
                        >
                          {isPhone ? "Call / SMS" : "Message on Telegram"}
                        </a>
                      );
                    })()}
                    <button
                      type="button"
                      onClick={() => {
                        setNewCategory(hr.category || "medical");
                        setNewDesc(hr.description || "");
                        setNewTitle(`${hr.category ? hr.category.charAt(0).toUpperCase() + hr.category.slice(1) : "Student"} support request`);
                        setMessage(`Pre-filled Post New Campaign from Help Request #${hr.id}.`);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      style={{
                        background: "#0f766e",
                        color: "#fff",
                        border: "none",
                        padding: "6px 10px",
                        borderRadius: "6px",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Create Campaign from This
                    </button>
                    <button
                      onClick={async () => {
                        const note = window.prompt("Optional note to send to the student on Telegram:", "Your request is approved. We will contact you shortly.") || "";
                        if (!window.confirm(`Approve Help Request #${hr.id} and notify the student on Telegram?`)) return;
                        const res = await fetch(`${API_BASE}/api/admin/help-requests/${hr.id}/decision`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ action: "approve", reason: note }),
                        });
                        if (res.ok) {
                          const data = await res.json().catch(() => ({}));
                          setMessage(data.notified ? `Help Request #${hr.id} approved & student notified!` : `Help Request #${hr.id} approved (Telegram not sent — check token/chat ID).`);
                          loadData();
                        } else {
                          const err = await res.text().catch(() => "");
                          setMessage(`Failed to approve #${hr.id}: ${res.status} ${err}`);
                        }
                      }}
                      style={{ background: "#059669", color: "#fff", border: "none", padding: "6px 11px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}
                    >
                      {hr.status === "approved" ? "Approved" : "Approve"}
                    </button>
                    <button
                      onClick={async () => {
                        const reason = window.prompt("Reason for rejecting (sent privately to the student on Telegram):", "Not enough details or proof provided.");
                        if (reason === null) return;
                        if (!window.confirm(`Reject Help Request #${hr.id} and notify the student on Telegram?`)) return;
                        const res = await fetch(`${API_BASE}/api/admin/help-requests/${hr.id}/decision`, {
                          method: "POST",
                          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
                          body: JSON.stringify({ action: "reject", reason }),
                        });
                        if (res.ok) {
                          const data = await res.json().catch(() => ({}));
                          setMessage(data.notified ? `Help Request #${hr.id} rejected & student notified.` : `Help Request #${hr.id} rejected (Telegram not sent — check token/chat ID).`);
                          loadData();
                        } else {
                          const err = await res.text().catch(() => "");
                          setMessage(`Failed to reject #${hr.id}: ${res.status} ${err}`);
                        }
                      }}
                      style={{ background: "#dc2626", color: "#fff", border: "none", padding: "6px 11px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 600, cursor: "pointer" }}
                    >
                      {hr.status === "rejected" ? "Rejected" : "Reject"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!window.confirm("Delete this help request?")) return;
                        const res = await fetch(`${API_BASE}/api/admin/help-requests/${hr.id}/delete`, {
                          method: "POST",
                          headers: { Authorization: `Bearer ${token}` },
                        });
                        if (res.ok) {
                          setHelpRequests((prev) => prev.filter((item) => item.id !== hr.id));
                        }
                      }}
                      style={{
                        background: "#fee2e2",
                        color: "#b91c1c",
                        border: "none",
                        borderRadius: "8px",
                        padding: "8px 12px",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <h3 id="admin-pending-pledges" style={{ margin: 0, scrollMarginTop: "80px" }}>Pending Pledges (Oldest First)</h3>
        {pending.length === 0 ? (
          <div style={{ color: "#64748b" }}>All caught up! No pending pledges remaining to review.</div>
        ) : (
          pending.map((p) => (
            <div key={p.id} style={{ border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px", display: "grid", gap: "10px" }}>
              <div>
                <strong>Pledge #{p.id} — Campaign #{p.campaign_id}</strong>
                <div style={{ fontSize: "0.85rem", color: "#475569" }}>
                  Amount: {p.amount} ETB | Ref: {p.reference_number} | Anonymous: {p.is_anonymous ? "yes" : "no"}
                </div>
              </div>
              <ProtectedReceiptImage receiptUrl={p.receipt_url} token={token} alt={`Receipt for ${p.reference_number}`} />
              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                <button onClick={() => { if (window.confirm(`Approve pledge #${p.id} (Ref: ${p.reference_number})? This will add it to the public verified total.`)) handleApprove(p.id); }} style={{ background: "#0f766e", color: "#fff", border: "none", padding: "7px 14px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>Approve</button>
                <button onClick={() => setRejectingId(p.id)} style={{ background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5", padding: "7px 14px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>Reject</button>
              </div>
              {rejectingId === p.id && (
                <div style={{ display: "grid", gap: "8px", background: "#fef2f2", padding: "10px", borderRadius: "8px" }}>
                  <select value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} style={{ padding: "7px", borderRadius: "6px", border: "1px solid #fca5a5" }}>
                    <option>Unclear / blurry receipt</option>
                    <option>Wrong amount or reference number</option>
                    <option>Not a valid transfer receipt</option>
                    <option>Other</option>
                  </select>
                  {rejectReason === "Other" && (
                    <input value={customReason} onChange={(e) => setCustomReason(e.target.value)} placeholder="Type custom rejection reason..." style={{ padding: "7px", borderRadius: "6px", border: "1px solid #fca5a5" }} />
                  )}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => { if (window.confirm(`Reject pledge #${p.id} (Ref: ${p.reference_number})?`)) handleConfirmReject(p.id); }} style={{ background: "#dc2626", color: "#fff", border: "none", padding: "6px 12px", borderRadius: "6px", fontWeight: 600, cursor: "pointer" }}>Confirm Reject</button>
                    <button onClick={() => setRejectingId(null)} style={{ background: "#e2e8f0", border: "none", padding: "6px 12px", borderRadius: "6px", cursor: "pointer" }}>Cancel</button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div style={{ background: "#fff", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "18px" }}>
        <h3 id="admin-history" style={{ marginTop: 0, marginBottom: "12px", color: "#0f172a", scrollMarginTop: "80px" }}>Recent Activity History ({history.length})</h3>
        {history.length === 0 ? (
          <p style={{ margin: 0, color: "#64748b", fontSize: "0.9rem" }}>No history recorded yet. Approved/rejected requests and pledges will appear here.</p>
        ) : (
          <div style={{ display: "grid", gap: "8px" }}>
            {history.map((item) => (
              <div key={item.id} style={{ padding: "10px 12px", borderRadius: "8px", background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "0.86rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "8px", flexWrap: "wrap", fontWeight: 600 }}>
                  <span style={{ color: item.action === "approved" ? "#059669" : "#b91c1c", textTransform: "uppercase", fontSize: "0.75rem" }}>
                    {item.action} · {item.target_type}
                  </span>
                  <span style={{ color: "#64748b", fontSize: "0.75rem" }}>{item.created_at}</span>
                </div>
                <div style={{ color: "#334155", marginTop: "4px" }}>{item.details}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
