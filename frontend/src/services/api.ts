const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

export async function getCampaigns() {
  const res = await fetch(`${API_BASE}/campaigns`);
  return res.json();
}

export async function getCampaign(id: number) {
  const res = await fetch(`${API_BASE}/campaigns/${id}`);
  return res.json();
}
