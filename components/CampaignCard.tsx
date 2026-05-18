import Link from "next/link";
import { Campaign } from "@/lib/api";
import { Badge } from "@/components/ui/Badge";

function fmt(n: number) {
  return new Intl.NumberFormat("fr-SN", { style: "currency", currency: "XOF", maximumFractionDigits: 0 }).format(n);
}

export function CampaignCard({ c }: { c: Campaign }) {
  const pct = Math.min(100, Math.round((c.collected_amount / c.goal_amount) * 100));
  return (
    <Link href={`/campaigns/${c.id}`} id={`campaign-card-${c.id}`}>
      <div className="bg-white border border-stone-200 rounded-lg p-5 hover:border-stone-300 transition-colors cursor-pointer">
        <div className="flex items-start justify-between gap-2 mb-3">
          <h2 className="font-semibold text-stone-900 text-sm leading-snug">{c.title}</h2>
          <Badge label={c.status} />
        </div>
        <p className="text-xs text-stone-500 mb-4 line-clamp-2">{c.description}</p>
        {/* Progress bar */}
        <div className="h-1.5 w-full bg-stone-100 rounded-full overflow-hidden mb-2">
          <div
            className="h-full bg-stone-800 rounded-full transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono text-stone-500">
          <span>{fmt(c.collected_amount)}</span>
          <span>{pct}% of {fmt(c.goal_amount)}</span>
        </div>
      </div>
    </Link>
  );
}
