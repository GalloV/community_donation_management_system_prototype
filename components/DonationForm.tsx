"use client";
import { useState } from "react";
import { donateMoney } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function DonationForm({ campaignId, onSuccess }: { campaignId: string; onSuccess: () => void }) {
  const [amount, setAmount] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [currency, setCurrency] = useState("XOF");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await donateMoney({ campaign_id: campaignId, amount: Number(amount), currency, display_name: displayName });
      setSuccess("Donation recorded successfully!");
      setAmount("");
      setDisplayName("");
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to donate");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" id="form-donate-money">
      <Input
        label="Amount"
        id="input-donation-amount"
        type="number"
        min="1"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        placeholder="e.g. 10000"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="input-donation-currency" className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
          Currency
        </label>
        <select
          id="input-donation-currency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value)}
          className="border border-stone-200 rounded px-3 py-2 text-sm bg-white focus:outline-none"
        >
          <option value="XOF">XOF</option>
          <option value="USD">USD</option>
          <option value="EUR">EUR</option>
        </select>
      </div>
      <Input
        label="Display Name (optional)"
        id="input-donation-name"
        type="text"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Anonymous"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-emerald-600">{success}</p>}
      <Button id="btn-submit-donation" type="submit" disabled={loading}>
        {loading ? "Submitting…" : "Donate Money"}
      </Button>
    </form>
  );
}
