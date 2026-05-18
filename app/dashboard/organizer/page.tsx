"use client";
import { useEffect, useState } from "react";
import {
  getMyCampaigns, createCampaign, getMyDistributions, setCampaignStatus,
  Campaign, Distribution,
} from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import Link from "next/link";
import { DistributionForm } from "@/components/DistributionForm";
import { RequireAuth } from "@/components/RequireAuth";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(n);
}

export default function OrganizerDashboard() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [distributions, setDistributions] = useState<Distribution[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDist, setShowDist] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  // Create campaign form
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [goal, setGoal] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");

  function load() {
    Promise.all([getMyCampaigns(), getMyDistributions()])
      .then(([c, d]) => { setCampaigns(c); setDistributions(d); })
      .finally(() => setLoading(false));
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      await createCampaign({ title, description, goal_amount: Number(goal), start_date: startDate, end_date: endDate });
      setMsg("Campaign created — pending admin approval.");
      setShowCreate(false);
      setTitle(""); setDescription(""); setGoal(""); setStartDate(""); setEndDate("");
      load();
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Failed to create campaign");
    } finally {
      setCreating(false);
    }
  }

  async function closeC(id: string) {
    try {
      await setCampaignStatus(id, "CLOSED");
      setMsg("Campaign closed.");
      load();
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Error");
    }
  }

  if (loading) return <p className="text-sm text-stone-500">Loading…</p>;

  return (
    <RequireAuth role="ORGANIZER">
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-stone-900">Organizer Dashboard</h1>
        <Button id="btn-new-campaign" onClick={() => setShowCreate((s) => !s)} variant="secondary" size="sm">
          {showCreate ? "Cancel" : "+ New Campaign"}
        </Button>
      </div>

      {msg && <p className="text-sm text-emerald-600">{msg}</p>}

      {/* Create Campaign Form */}
      {showCreate && (
        <Card>
          <CardHeader><CardTitle>Create Campaign</CardTitle></CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="flex flex-col gap-3" id="form-create-campaign">
              <Input label="Title" id="input-camp-title" type="text" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Campaign name" />
              <div className="flex flex-col gap-1">
                <label className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="border border-stone-200 rounded px-3 py-2 text-sm bg-white focus:outline-none resize-none"
                  placeholder="Campaign description…"
                />
              </div>
              <Input label="Goal Amount (XOF)" id="input-camp-goal" type="number" min="1" value={goal} onChange={(e) => setGoal(e.target.value)} required placeholder="500000" />
              <Input label="Start Date" id="input-camp-start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
              <Input label="End Date" id="input-camp-end" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} required />
              {createError && <p className="text-xs text-red-600">{createError}</p>}
              <Button id="btn-create-campaign-submit" type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create Campaign"}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* My Campaigns */}
      <Card>
        <CardHeader><CardTitle>My Campaigns</CardTitle></CardHeader>
        <CardContent>
          {campaigns.length === 0 ? <p className="text-sm text-stone-500">No campaigns yet.</p> : (
            <Table>
              <Thead>
                <Tr><Th>Title</Th><Th>Status</Th><Th>Collected</Th><Th>Goal</Th><Th>Actions</Th></Tr>
              </Thead>
              <Tbody>
                {campaigns.map((c) => (
                  <Tr key={c.id}>
                    <Td>
                      <Link
                        href={`/dashboard/organizer/campaigns/${c.id}`}
                        className="font-medium hover:underline text-stone-900"
                      >
                        {c.title}
                      </Link>
                    </Td>
                    <Td><Badge label={c.status} /></Td>
                    <Td className="font-mono text-xs">{fmt(c.collected_amount)}</Td>
                    <Td className="font-mono text-xs">{fmt(c.goal_amount)}</Td>
                    <Td>
                      <div className="flex gap-2">
                        <Link href={`/dashboard/organizer/campaigns/${c.id}`}>
                          <Button id={`btn-manage-${c.id}`} size="sm" variant="secondary">
                            Manage
                          </Button>
                        </Link>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Distribution Form */}
      {showDist && (
        <Card>
          <CardHeader><CardTitle>New Distribution Request</CardTitle></CardHeader>
          <CardContent>
            <DistributionForm campaignId={showDist} onSuccess={() => { load(); setShowDist(null); }} />
          </CardContent>
        </Card>
      )}

      {/* My Distribution Requests */}
      <Card>
        <CardHeader><CardTitle>My Distribution Requests</CardTitle></CardHeader>
        <CardContent>
          {distributions.length === 0 ? <p className="text-sm text-stone-500">No distribution requests.</p> : (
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
