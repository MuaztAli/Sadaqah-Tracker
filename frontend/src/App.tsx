import { useEffect, useState } from "react";
import { getCampaigns } from "./services/api";
import type { Campaign } from "./types/api";

export default function App() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);

  useEffect(() => {
    getCampaigns().then((res) => setCampaigns(res.campaigns ?? [])).catch(() => {});
  }, []);

  return (
    <main style={{ maxWidth: 640, margin: "2rem auto", fontFamily: "system-ui, sans-serif", padding: "0 1rem" }}>
      <h1>Sadaqah-Tracker (Group 4)</h1>
      <p>Phase 0/1 frontend connected to backend API.</p>
      {campaigns.map((c) => {
        const pct = Math.min(100, Math.round((c.verified_amount / c.target_amount) * 100));
        return (
          <div key={c.id} style={{ border: "1px solid #ddd", borderRadius: 8, padding: "1rem", marginTop: "1rem" }}>
            <h2>{c.title}</h2>
            <p>
              <strong>{c.verified_amount}</strong> / {c.target_amount} ETB ({pct}%) — Status: <strong>{c.status}</strong>
            </p>
          </div>
        );
      })}
    </main>
  );
}
