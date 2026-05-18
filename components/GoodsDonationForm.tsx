"use client";
import { useState } from "react";
import { donateGoods } from "@/lib/api";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export function GoodsDonationForm({ campaignId, onSuccess }: { campaignId: string; onSuccess: () => void }) {
  const [description, setDescription] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState("units");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      await donateGoods({
        campaign_id: campaignId,
        description,
        quantity: Number(quantity),
        unit,
        display_name: displayName,
      });
      setSuccess("Goods donation submitted! (pending moderation if enabled)");
      setDescription("");
      setQuantity("");
      setDisplayName("");
      onSuccess();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to submit goods donation");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3" id="form-donate-goods">
      <Input
        label="Description"
        id="input-goods-description"
        type="text"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        required
        placeholder="e.g. Rice bags"
      />
      <Input
        label="Quantity"
        id="input-goods-quantity"
        type="number"
        min="1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        required
        placeholder="e.g. 10"
      />
      <div className="flex flex-col gap-1">
        <label htmlFor="input-goods-unit" className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
          Unit
        </label>
        <select
          id="input-goods-unit"
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          className="border border-stone-200 rounded px-3 py-2 text-sm bg-white focus:outline-none"
        >
          <option value="units">units</option>
          <option value="kg">kg</option>
          <option value="bags">bags</option>
          <option value="boxes">boxes</option>
          <option value="liters">liters</option>
        </select>
      </div>
      <Input
        label="Display Name (optional)"
        id="input-goods-name"
        type="text"
        value={displayName}
        onChange={(e) => setDisplayName(e.target.value)}
        placeholder="Anonymous"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      {success && <p className="text-xs text-emerald-600">{success}</p>}
      <Button id="btn-submit-goods" type="submit" variant="secondary" disabled={loading}>
        {loading ? "Submitting…" : "Donate Goods"}
      </Button>
    </form>
  );
}
