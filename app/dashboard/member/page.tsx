"use client";
import { useEffect, useState } from "react";
import { getMyDonations, getMyApplications, getVolunteerProjects, applyVolunteer, Donation, VolunteerApplication, VolunteerProject } from "@/lib/api";
import { RequireAuth } from "@/components/RequireAuth";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Table, Thead, Th, Tbody, Tr, Td } from "@/components/ui/Table";
import { Button } from "@/components/ui/Button";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(n);
}

export default function MemberDashboard() {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [applications, setApplications] = useState<VolunteerApplication[]>([]);
  const [projects, setProjects] = useState<VolunteerProject[]>([]);
  const [applying, setApplying] = useState<string | null>(null);
  const [applyMsg, setApplyMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getMyDonations(), getMyApplications(), getVolunteerProjects()])
      .then(([d, a, p]) => { setDonations(d); setApplications(a); setProjects(p); })
      .finally(() => setLoading(false));
  }, []);

  async function apply(calendarId: string) {
    setApplyMsg("");
    setApplying(calendarId);
    try {
      await applyVolunteer({ calendar_id: calendarId });
      setApplyMsg("Application submitted!");
      const a = await getMyApplications();
      setApplications(a);
    } catch (err: unknown) {
      setApplyMsg(err instanceof Error ? err.message : "Failed to apply");
    } finally {
      setApplying(null);
    }
  }

  if (loading) return <p className="text-sm text-stone-500">Loading…</p>;

  return (
    <RequireAuth role="MEMBER">
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold text-stone-900">Member Dashboard</h1>

      {/* Donation History */}
      <Card>
        <CardHeader><CardTitle>My Donations</CardTitle></CardHeader>
        <CardContent>
          {donations.length === 0 ? (
            <p className="text-sm text-stone-500">No donations yet.</p>
          ) : (
            <Table>
              <Thead>
                <Tr>
                  <Th>Date</Th>
                  <Th>Amount</Th>
                  <Th>Currency</Th>
                  <Th>Display Name</Th>
                  <Th>Status</Th>
                </Tr>
              </Thead>
              <Tbody>
                {donations.map((d) => (
                  <Tr key={d.id}>
                    <Td className="font-mono text-xs">{new Date(d.date).toLocaleDateString()}</Td>
                    <Td className="font-mono text-xs">{d.currency === "XOF" ? fmt(d.amount) : d.amount}</Td>
                    <Td className="font-mono text-xs">{d.currency}</Td>
                    <Td>{d.display_name || "—"}</Td>
                    <Td><Badge label={d.status} /></Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Volunteer Projects */}
      <Card>
        <CardHeader><CardTitle>Volunteer Opportunities</CardTitle></CardHeader>
        <CardContent>
          {applyMsg && <p className="text-xs text-emerald-600 mb-3">{applyMsg}</p>}
          {projects.length === 0 ? (
            <p className="text-sm text-stone-500">No volunteer projects available.</p>
          ) : (
            <div className="flex flex-col gap-4">
              {projects.map((p) => (
                <div key={p.id} className="border border-stone-100 rounded p-3">
                  <p className="font-medium text-sm text-stone-900">{p.title}</p>
                  <p className="text-xs text-stone-500 mb-2">{p.location}</p>
                  {p.calendars && p.calendars.length > 0 && (
                    <div className="flex flex-col gap-1.5">
                      {p.calendars.map((cal) => {
                        const full = cal.filled_spots >= cal.capacity;
                        return (
                          <div key={cal.id} className="flex items-center justify-between text-xs">
                            <span className="font-mono text-stone-600">
                              {cal.date} — {cal.roles_needed} ({cal.filled_spots}/{cal.capacity})
                            </span>
                            <Button
                              id={`btn-apply-${cal.id}`}
                              size="sm"
                              variant={full ? "secondary" : "primary"}
                              disabled={!!applying || full}
                              onClick={() => apply(cal.id)}
                            >
                              {full ? "Full" : applying === cal.id ? "…" : "Apply"}
                            </Button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* My Applications */}
      <Card>
        <CardHeader><CardTitle>My Volunteer Applications</CardTitle></CardHeader>
        <CardContent>
          {applications.length === 0 ? (
            <p className="text-sm text-stone-500">No applications yet.</p>
          ) : (
            <Table>
              <Thead>
                <Tr><Th>Applied At</Th><Th>Status</Th></Tr>
              </Thead>
              <Tbody>
                {applications.map((a) => (
                  <Tr key={a.id}>
                    <Td className="font-mono text-xs">{new Date(a.applied_at).toLocaleString()}</Td>
                    <Td><Badge label={a.status} /></Td>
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
