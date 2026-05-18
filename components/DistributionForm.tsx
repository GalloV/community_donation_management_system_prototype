"use client";
import { useState, useEffect } from "react";
import { createDistribution, getBeneficiaries, Beneficiary } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function DistributionForm({ campaignId, onSuccess }: { campaignId: string; onSuccess: () => void }) {
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [monetaryAmount, setMonetaryAmount] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getBeneficiaries().then(setBeneficiaries).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await createDistribution({
        campaign_id: campaignId,
        beneficiary_id: beneficiaryId,
        monetary_amount: Number(monetaryAmount),
        notes,
        date,
      });
      setSuccess("Distribution request submitted — pending admin approval.");
      setMonetaryAmount("");
      setNotes("");
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to create distribution");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" id="form-distribution">
      <div className="flex flex-col gap-1">
        <label htmlFor="input-beneficiary" className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
          Beneficiary
        </label>
        <select
          id="input-beneficiary"
          value={beneficiaryId}
          onChange={(e) => setBeneficiaryId(e.target.value)}
          required
          className="border border-stone-200 rounded px-3 py-2 text-sm bg-white focus:outline-none"
        >
          <option value="">Select beneficiary…</option>
          {beneficiaries.map((b) => (
            <option key={b.id} value={b.id}>{b.name} ({b.type})</option>
          ))}
        </select>
      </div>
      <Input
        label="Amount (XOF)"
        id="input-dist-amount"
        type="number"
        min="1"
        value={monetaryAmount}
        onChange={(e) => setMonetaryAmount(e.target.value)}
        required
        placeholder="e.g. 50000"
      />
      <Input
        label="Date"
        id="input-dist-date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="input-dist-notes" className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
          Notes
        </label>
        <textarea
          id="input-dist-notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          placeholder="Distribution details…"
          className="border border-stone-200 rounded px-3 py-2 text-sm bg-white focus:outline-none resize-none"
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-emerald-600">{success}</p>}
      <Button id="btn-submit-distribution" type="submit" disabled={loading}>
        {loading ? "Submitting…" : "Submit Distribution Request"}
      </Button>
    </form>
  );
}
