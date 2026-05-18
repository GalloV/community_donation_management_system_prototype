import React from "react";

export function Table({ children }: { children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm border-collapse">{children}</table>
    </div>
  );
}

export function Thead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="border-b border-stone-200">
      {children}
    </thead>
  );
}

export function Th({ children }: { children: React.ReactNode }) {
  return (
    <th className="text-left font-mono text-xs text-stone-500 uppercase tracking-wide pb-2 pr-4">
      {children}
    </th>
  );
}

export function Tbody({ children }: { children: React.ReactNode }) {
  return <tbody>{children}</tbody>;
}

export function Tr({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <tr className={`border-b border-stone-100 last:border-0 ${className}`}>
      {children}
    </tr>
  );
}

export function Td({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <td className={`py-2.5 pr-4 text-stone-700 ${className}`}>
      {children}
    </td>
  );
}
