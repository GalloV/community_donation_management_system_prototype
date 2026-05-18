"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getCampaign, Campaign } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { DonationForm } from "@/components/DonationForm";
import { GoodsDonationForm } from "@/components/GoodsDonationForm";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(n);
}

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<{ campaign: Campaign; available_balance: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"money" | "goods">("money");

  function load() {
    getCampaign(id)
      .then(setData)
      .catch(() => setError("Campaign not found."))
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, [id]);

  if (loading) return <p className="text-sm text-stone-500">Loading…</p>;
  if (error || !data) return <p className="text-sm text-red-600">{error}</p>;

  const { campaign: c, available_balance } = data;
  const pct = Math.min(100, Math.round((c.collected_amount / c.goal_amount) * 100));
  const token = typeof window !== "undefined" ? localStorage.getItem("cdms_token") : null;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-2">
          <h1 className="text-xl font-semibold text-stone-900">{c.title}</h1>
          <Badge label={c.status} />
        </div>
        <p className="text-sm text-stone-600">{c.description}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: "Collected", value: fmt(c.collected_amount) },
          { label: "Goal", value: fmt(c.goal_amount) },
          { label: "Available", value: fmt(available_balance) },
        ].map((s) => (
          <div key={s.label} className="border border-stone-200 rounded-lg p-3 bg-white">
            <p className="text-xs font-mono text-stone-500 mb-1">{s.label}</p>
            <p className="font-semibold text-stone-900 text-sm">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="h-2 w-full bg-stone-100 rounded-full overflow-hidden mb-1">
          <div className="h-full bg-stone-800 rounded-full" style={{ width: `${pct}%` }} />
        </div>
        <p className="text-xs font-mono text-stone-500">{pct}% funded</p>
      </div>

      {/* Donate */}
      {token ? (
        <Card>
          <CardHeader>
            <CardTitle>Make a Donation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <button
                id="tab-money"
                onClick={() => setTab("money")}
                className={`text-sm font-medium pb-1 border-b-2 transition-colors ${tab === "money" ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400 hover:text-stone-700"}`}
              >
                Money
              </button>
              <button
                id="tab-goods"
                onClick={() => setTab("goods")}
                className={`text-sm font-medium pb-1 border-b-2 transition-colors ${tab === "goods" ? "border-stone-900 text-stone-900" : "border-transparent text-stone-400 hover:text-stone-700"}`}
              >
                Goods
              </button>
            </div>
            {tab === "money" ? (
              <DonationForm campaignId={id} onSuccess={load} />
            ) : (
              <GoodsDonationForm campaignId={id} onSuccess={load} />
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="border border-stone-200 rounded-lg p-4 text-sm text-stone-500 text-center">
          <a href="/login" className="text-stone-900 font-medium hover:underline">Sign in</a> to donate to this campaign.
        </div>
      )}
    </div>
  );
}
