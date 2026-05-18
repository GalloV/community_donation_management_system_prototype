"use client";
import { useEffect, useState } from "react";
import { getCampaigns, Campaign } from "@/lib/api";
import { CampaignCard } from "@/components/CampaignCard";

export default function HomePage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCampaigns()
      .then(setCampaigns)
      .catch(() => setError("Could not load campaigns. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-stone-900">Active Campaigns</h1>
        <p className="text-sm text-stone-500 mt-1">Browse and support community campaigns.</p>
      </div>

      {loading && <p className="text-sm text-stone-500">Loading campaigns…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && campaigns.length === 0 && (
        <p className="text-sm text-stone-500">No active campaigns found.</p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {campaigns.map((c) => (
          <CampaignCard key={c.id} c={c} />
        ))}
      </div>
    </div>
  );
}
