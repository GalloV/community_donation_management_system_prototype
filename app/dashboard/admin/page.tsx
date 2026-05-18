"use client";
import { useEffect, useState } from "react";
import {
  getPendingDistributions, approveDistribution, rejectDistribution,
  getAllCampaigns, approveCampaign,
  getAuditLogs, getFlaggedUsers, getAdminUsers, setUserStatus,
  getModerationStatus, toggleModeration,
  Distribution, Campaign, User, AuditLog,
} from "@/lib/api";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";
import { AuditLogTable } from "@/components/AuditLogTable";
import { RequireAuth } from "@/components/RequireAuth";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(n);
}

export default function AdminDashboard() {
  const [pendingDists, setPendingDists] = useState<Distribution[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [flagged, setFlagged] = useState<User[]>([]);
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [modOn, setModOn] = useState(false);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  // Use Promise.allSettled so a single failing request doesn't wipe all state
  async function load() {
    const [dRes, cRes, uRes, fRes, lRes, mRes] = await Promise.allSettled([
      getPendingDistributions(),
      getAllCampaigns(),
      getAdminUsers(),
      getFlaggedUsers(),
      getAuditLogs(),
      getModerationStatus(),
    ]);
    if (dRes.status === "fulfilled") setPendingDists(dRes.value);
    if (cRes.status === "fulfilled") setCampaigns(cRes.value);
    if (uRes.status === "fulfilled") setUsers(uRes.value);
    if (fRes.status === "fulfilled") setFlagged(fRes.value);
    if (lRes.status === "fulfilled") setLogs(lRes.value);
    if (mRes.status === "fulfilled") setModOn(mRes.value.simulation_mode);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function act(fn: () => Promise<unknown>, successMsg: string) {
    setMsg("");
    try { await fn(); setMsg(successMsg); load(); }
    catch (err: unknown) { setMsg(err instanceof Error ? err.message : "Error"); }
  }

  // Moderation toggle updates state directly from response — doesn't depend on load()
  async function handleToggleMod() {
    setMsg("");
    try {
      const res = await toggleModeration();
      setModOn(res.simulation_mode);
      setMsg(`Goods moderation ${res.simulation_mode ? "enabled (photos will be rejected)" : "disabled (photos approved)"}`);
    } catch (err: unknown) {
      setMsg(err instanceof Error ? err.message : "Error toggling moderation");
    }
  }

  if (loading) return <p className="text-sm text-stone-500">Loading…</p>;

  // Campaigns with PENDING_REVIEW status await admin approval
  const pendingCampaigns = campaigns.filter((c) => c.status === "PENDING_REVIEW");

  return (
    <RequireAuth role="ADMIN">
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-stone-900">Admin Dashboard</h1>
        {/* Moderation Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-stone-500">Goods Moderation</span>
          <button
            id="btn-toggle-moderation"
            onClick={handleToggleMod}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${modOn ? "bg-stone-800" : "bg-stone-200"}`}
          >
            <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${modOn ? "translate-x-4" : "translate-x-1"}`} />
          </button>
          <Badge label={modOn ? "ON" : "OFF"} />
        </div>
      </div>

      {msg && <p className="text-sm text-emerald-600 border border-emerald-200 rounded px-3 py-2">{msg}</p>}

      {/* Pending Distributions */}
      <Card>
        <CardHeader><CardTitle>Pending Distribution Requests</CardTitle></CardHeader>
        <CardContent>
          {pendingDists.length === 0 ? <p className="text-sm text-stone-500">No pending distributions.</p> : (
            <Table>
              <Thead>
                <Tr><Th>Date</Th><Th>Amount</Th><Th>Notes</Th><Th>Actions</Th></Tr>
              </Thead>
              <Tbody>
                {pendingDists.map((d) => (
                  <Tr key={d.id}>
                    <Td className="font-mono text-xs">{new Date(d.date).toLocaleDateString()}</Td>
                    <Td className="font-mono text-xs">{fmt(d.monetary_amount)}</Td>
                    <Td className="text-xs text-stone-500">{d.notes || "—"}</Td>
                    <Td>
                      <div className="flex gap-2">
                        <Button
                          id={`btn-approve-dist-${d.id}`}
                          size="sm"
                          onClick={() => act(() => approveDistribution(d.id), "Distribution approved.")}
                        >
                          Approve
                        </Button>
                        <Button
                          id={`btn-reject-dist-${d.id}`}
                          size="sm"
                          variant="danger"
                          onClick={() => act(() => rejectDistribution(d.id), "Distribution rejected.")}
                        >
                          Reject
                        </Button>
                      </div>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Pending Campaigns */}
      <Card>
        <CardHeader><CardTitle>Pending Campaigns ({pendingCampaigns.length})</CardTitle></CardHeader>
        <CardContent>
          {pendingCampaigns.length === 0 ? <p className="text-sm text-stone-500">No pending campaigns.</p> : (
            <Table>
              <Thead>
                <Tr><Th>Title</Th><Th>Goal</Th><Th>Status</Th><Th>Action</Th></Tr>
              </Thead>
              <Tbody>
                {pendingCampaigns.map((c) => (
                  <Tr key={c.id}>
                    <Td className="font-medium text-sm">{c.title}</Td>
                    <Td className="font-mono text-xs">{fmt(c.goal_amount)}</Td>
                    <Td><Badge label={c.status} /></Td>
                    <Td>
                      <Button
                        id={`btn-approve-campaign-${c.id}`}
                        size="sm"
                        onClick={() => act(() => approveCampaign(c.id), "Campaign approved and set to ACTIVE.")}
                      >
                        Approve
                      </Button>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Flagged Users */}
      {flagged.length > 0 && (
        <Card>
          <CardHeader><CardTitle>Flagged Users ({flagged.length})</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <Thead>
                <Tr><Th>Email</Th><Th>Violations</Th><Th>Status</Th><Th>Action</Th></Tr>
              </Thead>
              <Tbody>
                {flagged.map((u) => (
                  <Tr key={u.id}>
                    <Td className="font-mono text-xs">{u.email}</Td>
                    <Td className="font-mono text-xs">{u.violation_count}</Td>
                    <Td><Badge label={u.account_status} /></Td>
                    <Td>
                      {u.account_status !== "SUSPENDED" && (
                        <Button
                          id={`btn-suspend-${u.id}`}
                          size="sm"
                          variant="danger"
                          onClick={() => act(() => setUserStatus(u.id, "SUSPENDED"), "User suspended.")}
                        >
                          Suspend
                        </Button>
                      )}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* All Users */}
      <Card>
        <CardHeader><CardTitle>All Users ({users.length})</CardTitle></CardHeader>
        <CardContent>
          {users.length === 0 ? <p className="text-sm text-stone-500">No users found.</p> : (
            <Table>
              <Thead>
                <Tr><Th>Email</Th><Th>Role</Th><Th>Status</Th><Th>Violations</Th><Th>Action</Th></Tr>
              </Thead>
              <Tbody>
                {users.map((u) => (
                  <Tr key={u.id}>
                    <Td className="font-mono text-xs">{u.email}</Td>
                    <Td><Badge label={u.role} /></Td>
                    <Td><Badge label={u.account_status} /></Td>
                    <Td className="font-mono text-xs">{u.violation_count}</Td>
                    <Td>
                      {u.account_status === "SUSPENDED" ? (
                        <Button
                          id={`btn-activate-${u.id}`}
                          size="sm"
                          variant="secondary"
                          onClick={() => act(() => setUserStatus(u.id, "ACTIVE"), "User activated.")}
                        >
                          Activate
                        </Button>
                      ) : u.role !== "ADMIN" && (
                        <Button
                          id={`btn-suspend-user-${u.id}`}
                          size="sm"
                          variant="ghost"
                          onClick={() => act(() => setUserStatus(u.id, "SUSPENDED"), "User suspended.")}
                        >
                          Suspend
                        </Button>
                      )}
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Audit Log */}
      <Card>
        <CardHeader><CardTitle>Audit Log</CardTitle></CardHeader>
        <CardContent>
          <AuditLogTable logs={logs} />
        </CardContent>
      </Card>
    </div>
    </RequireAuth>
  );
}
