import type {
  AdminLoginResponse,
  Campaign,
  CampaignsResponse,
  PendingPledgesResponse,
  PledgeCreateResponse,
  ReviewPledgeResponse,
} from "../types/api";

const API_BASE = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.VITE_API_BASE_URL || "https://sadaqah-tracker-api.onrender.com/api";
const SERVER_ORIGIN = API_BASE.replace(/\/api\/?$/, "");

export async function getCampaigns(): Promise<CampaignsResponse> {
  const res = await fetch(`${API_BASE}/campaigns`);
  return res.json();
}

export async function getCampaign(id: number): Promise<Campaign> {
  const res = await fetch(`${API_BASE}/campaigns/${id}`);
  return res.json();
}

export async function submitPledge(
  campaignId: number,
  formData: FormData
): Promise<PledgeCreateResponse> {
  const res = await fetch(`${API_BASE}/campaigns/${campaignId}/pledges`, {
    method: "POST",
    body: formData,
  });
  return res.json();
}

export async function adminLogin(
  email: string,
  password: string
): Promise<AdminLoginResponse> {
  const res = await fetch(`${API_BASE}/admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

export async function getPendingPledges(
  token: string
): Promise<PendingPledgesResponse> {
  const res = await fetch(`${API_BASE}/admin/pledges?status=pending`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

export async function reviewPledge(
  pledgeId: number,
  action: "approve" | "reject",
  token: string
): Promise<ReviewPledgeResponse> {
  const res = await fetch(`${API_BASE}/admin/pledges/${pledgeId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ action }),
  });
  return res.json();
}

export async function markCampaignDelivered(
  campaignId: number,
  token: string
): Promise<{ id: number; status: "delivered" }> {
  const res = await fetch(`${API_BASE}/admin/campaigns/${campaignId}/deliver`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

// Fetches protected receipt images using the Bearer token for <img> tags
export async function fetchProtectedReceiptBlobUrl(
  receiptUrl: string,
  token: string
): Promise<string> {
  if (receiptUrl.startsWith("data:")) return receiptUrl;
  const url = receiptUrl.startsWith("http")
    ? receiptUrl
    : `${SERVER_ORIGIN}${receiptUrl}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error("Failed to load receipt image.");
  const blob = await res.blob();
  return URL.createObjectURL(blob);
}
