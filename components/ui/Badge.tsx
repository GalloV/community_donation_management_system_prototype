const colorMap: Record<string, string> = {
  ACTIVE:   "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED:   "bg-stone-100 text-stone-600 border-stone-200",
  PENDING:  "bg-amber-50 text-amber-700 border-amber-200",
  APPROVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  REJECTED: "bg-red-50 text-red-700 border-red-200",
  FLAGGED:  "bg-red-50 text-red-700 border-red-200",
  SUSPENDED:"bg-orange-50 text-orange-700 border-orange-200",
  ACTIVE_USER: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export function Badge({ label }: { label: string }) {
  const cls = colorMap[label] ?? "bg-stone-100 text-stone-600 border-stone-200";
  return (
    <span className={`font-mono text-xs border rounded px-2 py-0.5 ${cls}`}>
      {label}
    </span>
  );
}
