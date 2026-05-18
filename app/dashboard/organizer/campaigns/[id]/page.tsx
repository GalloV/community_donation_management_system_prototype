"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  getCampaign, getCampaignDonations, getMyDistributions, setCampaignStatus,
  Campaign, Donation, Distribution,
} from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";
import { DistributionForm } from "@/components/DistributionForm";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", {
    style: "currency", currency: "XOF", maximumFractionDigits: 0,
  }).format(n);
}

export default function OrganizerCampaignPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [balance, setBalance] = useState(0);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [showDist, setShowDist] = useState(false);
  const [msg, setMsg] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    const [cRes, dRes, distRes] = await Promise.allSettled([
      getCampaign(id),
      getCampaignDonations(id),
      getMyDistributions(),
    ]);
    if (cRes.status === "fulfilled") {
      setCampaign(cRes.value.campaign);
      setBalance(cRes.value.available_balance);
    }
    if (dRes.status === "fulfilled") setDonations(dRes.value);
    if (distRes.status === "fulfilled")
      setDistributions(distRes.value.filter((d) => d.campaign_id === id));
    setLoading(false);
  }

  useEffect(() => { load(); }, [id]);

  async function handleClose() {
    setMsg("");
    try {
      await setCampaignStatus(id, "CLOSED");
      setMsg("Campaign closed successfully.");
      load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Error");
    }
  }

  if (loading) return <p className="text-sm text-stone-500">Loading…</p>;
  if (!campaign) return <p className="text-sm text-red-500">Campaign not found.</p>;

  const pct = campaign.goal_amount > 0
    ? Math.min(100, Math.round((campaign.collected_amount / campaign.goal_amount) * 100))
    : 0;

  const totalDonors = donations.length;
  const totalCollected = donations.reduce((s, d) => s + d.amount, 0);

  return (
    <RequireAuth role="ORGANIZER">
      <div className="flex flex-col gap-6">
        {/* Header */}
        <div className="flex items-start justify-between">
          <div>
            <Link
              href="/dashboard/organizer"
              className="text-xs text-stone-400 hover:text-stone-600 mb-1 inline-block"
            >
              ← Back to Dashboard
            </Link>
            <h1 className="text-xl font-semibold text-stone-900">{campaign.title}</h1>
            <p className="text-sm text-stone-500 mt-1">{campaign.description}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-4">
            <Badge label={campaign.status} />
            {campaign.status === "ACTIVE" && (
              <>
                <Button
                  id="btn-org-distribute"
                  size="sm"
                  variant="secondary"
                  onClick={() => setShowDist((s) => !s)}
                >
                  {showDist ? "Cancel" : "New Distribution"}
                </Button>
                <Button
                  id="btn-org-close"
                  size="sm"
                  variant="ghost"
                  onClick={handleClose}
                >
                  Close Campaign
                </Button>
              </>
            )}
          </div>
        </div>

        {msg && (
          <p className="text-sm text-emerald-600 border border-emerald-200 rounded px-3 py-2">
            {msg}
          </p>
        )}

        {/* Financial Summary */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Goal", value: fmt(campaign.goal_amount) },
            { label: "Collected", value: fmt(campaign.collected_amount) },
            { label: "Reserved", value: fmt(campaign.reserved_amount) },
            { label: "Available", value: fmt(balance), highlight: true },
          ].map(({ label, value, highlight }) => (
            <div key={label} className={`border rounded p-3 ${highlight ? "border-stone-400" : "border-stone-200"}`}>
              <p className="text-xs font-mono text-stone-500 uppercase tracking-wide">{label}</p>
              <p className={`text-lg font-semibold mt-0.5 ${highlight ? "text-stone-900" : "text-stone-700"}`}>
                {value}
              </p>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div>
          <div className="flex justify-between text-xs font-mono text-stone-500 mb-1">
            <span>{pct}% funded</span>
            <span>{campaign.start_date} → {campaign.end_date}</span>
          </div>
          <div className="h-1.5 bg-stone-100 rounded-full overflow-hidden border border-stone-200">
            <div className="h-full bg-stone-800 rounded-full" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Distribution Form */}
        {showDist && (
          <Card>
            <CardHeader><CardTitle>New Distribution Request</CardTitle></CardHeader>
            <CardContent>
              <DistributionForm
                campaignId={id}
                onSuccess={() => { setShowDist(false); load(); }}
              />
            </CardContent>
          </Card>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="border border-stone-200 rounded p-3">
            <p className="text-xs font-mono text-stone-500 uppercase tracking-wide">Total Donors</p>
            <p className="text-2xl font-semibold text-stone-900 mt-0.5">{totalDonors}</p>
          </div>
          <div className="border border-stone-200 rounded p-3">
            <p className="text-xs font-mono text-stone-500 uppercase tracking-wide">Total Received</p>
            <p className="text-2xl font-semibold text-stone-900 mt-0.5">{fmt(totalCollected)}</p>
          </div>
        </div>

        {/* Donation History */}
        <Card>
          <CardHeader><CardTitle>Donation History ({donations.length})</CardTitle></CardHeader>
          <CardContent>
            {donations.length === 0 ? (
              <p className="text-sm text-stone-500">No donations yet.</p>
            ) : (
              <Table>
                <Thead>
                  <Tr><Th>Date</Th><Th>Amount</Th><Th>Donor</Th><Th>Status</Th></Tr>
                </Thead>
                <Tbody>
                  {donations.map((d) => (
                    <Tr key={d.id}>
                      <Td className="font-mono text-xs">{new Date(d.date).toLocaleString()}</Td>
                      <Td className="font-mono text-xs">{fmt(d.amount)}</Td>
                      <Td className="text-sm">{d.display_name || <span className="text-stone-400 italic">Anonymous</span>}</Td>
                      <Td><Badge label={d.status} /></Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Distribution History */}
        <Card>
          <CardHeader><CardTitle>Distribution Requests ({distributions.length})</CardTitle></CardHeader>
          <CardContent>
            {distributions.length === 0 ? (
              <p className="text-sm text-stone-500">No distribution requests for this campaign.</p>
            ) : (
              <Table>
                <Thead>
                  <Tr><Th>Date</Th><Th>Amount</Th><Th>Status</Th><Th>Notes</Th></Tr>
                </Thead>
                <Tbody>
                  {distributions.map((d) => (
                    <Tr key={d.id}>
                      <Td className="font-mono text-xs">{new Date(d.date).toLocaleDateString()}</Td>
                      <Td className="font-mono text-xs">{fmt(d.monetary_amount)}</Td>
                      <Td><Badge label={d.status} /></Td>
                      <Td className="text-xs text-stone-500">{d.notes || "—"}</Td>
                    </Tr>
                  ))}
                </Tbody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </RequireAuth>
  );
}
