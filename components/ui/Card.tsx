import React from "react";

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={`bg-white border border-stone-200 rounded-lg p-5 ${className}`}>
      {children}
    </div>
  );
}

export function CardHeader({ children }: { children: React.ReactNode }) {
  return <div className="mb-3">{children}</div>;
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="text-base font-semibold text-stone-900">{children}</h2>;
}

export function CardContent({ children }: { children: React.ReactNode }) {
  return <div className="text-sm text-stone-600">{children}</div>;
}
