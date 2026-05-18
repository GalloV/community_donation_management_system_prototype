import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

export function Input({ label, id, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
        {label}
      </label>
      <input
        id={id}
        className={`border border-stone-200 rounded px-3 py-2 text-sm bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 transition-colors ${className}`}
        {...props}
      />
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  children: React.ReactNode;
}

export function Select({ label, id, className = "", children, ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
        {label}
      </label>
      <select
        id={id}
        className={`border border-stone-200 rounded px-3 py-2 text-sm bg-white text-stone-900 focus:outline-none focus:border-stone-400 transition-colors ${className}`}
        {...props}
      >
        {children}
      </select>
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
}

export function Textarea({ label, id, className = "", ...props }: TextareaProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-xs font-medium text-stone-600 font-mono uppercase tracking-wide">
        {label}
      </label>
      <textarea
        id={id}
        className={`border border-stone-200 rounded px-3 py-2 text-sm bg-white text-stone-900 placeholder:text-stone-400 focus:outline-none focus:border-stone-400 transition-colors resize-none ${className}`}
        {...props}
      />
    </div>
  );
}
