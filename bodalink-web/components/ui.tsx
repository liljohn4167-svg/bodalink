'use client';

import React from 'react';
import { initials } from '@/lib/format';

export function Logo({ size = 28, white = false }: { size?: number; white?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-extrabold tracking-tight" style={{ color: white ? '#fff' : '#0B0B0B' }}>
      <span
        className="inline-grid place-items-center rounded-xl text-white"
        style={{ width: size, height: size, background: '#0EA55B', fontSize: size * 0.5 }}
      >
        B
      </span>
      <span style={{ fontSize: size * 0.55 }}>Bodalink</span>
    </span>
  );
}

export function Button({
  children,
  variant = 'primary',
  className = '',
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'dark' | 'ghost' | 'outline' }) {
  const base = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    dark: 'bg-ink text-white hover:bg-black',
    ghost: 'bg-gray-100 text-ink hover:bg-gray-200',
    outline: 'border border-gray-200 text-ink hover:bg-gray-50',
  }[variant];
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-semibold transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none ${base} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function Input({ label, ...props }: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <input className="input" {...props} />
    </label>
  );
}

export function Textarea({ label, ...props }: { label?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <textarea className="input" rows={3} {...props} />
    </label>
  );
}

export function Select({ label, children, ...props }: { label?: string } & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="block">
      {label && <span className="label">{label}</span>}
      <select className="input" {...props}>
        {children}
      </select>
    </label>
  );
}

export function Card({ children, className = '', ...rest }: { children: React.ReactNode; className?: string } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`card p-4 ${className}`} {...rest}>
      {children}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-700',
  accepted: 'bg-blue-100 text-blue-700',
  ongoing: 'bg-brand-light text-brand-dark',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-red-100 text-red-700',
  active: 'bg-green-100 text-green-700',
  banned: 'bg-red-100 text-red-700',
  online: 'bg-green-100 text-green-700',
  offline: 'bg-gray-100 text-gray-600',
  verified: 'bg-green-100 text-green-700',
};

export function StatusBadge({ status }: { status: string }) {
  const key = status.toLowerCase();
  const cls = STATUS_STYLES[key] || 'bg-gray-100 text-gray-600';
  return <span className={`chip ${cls}`}>{status}</span>;
}

export function Spinner({ size = 18 }: { size?: number }) {
  return (
    <span
      className="inline-block animate-spin rounded-full border-2 border-gray-300 border-t-brand"
      style={{ width: size, height: size }}
    />
  );
}

export function Avatar({ name, src, size = 40 }: { name: string; src?: string | null; size?: number }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }
  return (
    <span
      className="inline-grid place-items-center rounded-full bg-brand-light font-bold text-brand-dark"
      style={{ width: size, height: size, fontSize: size * 0.4 }}
    >
      {initials(name || '?')}
    </span>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-gray-200 py-12 text-center">
      <p className="font-semibold text-gray-700">{title}</p>
      {hint && <p className="mt-1 text-sm text-muted">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-ink">{title}</h1>
        {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value, icon, accent }: { label: string; value: React.ReactNode; icon?: React.ReactNode; accent?: string }) {
  return (
    <div className="card flex items-center gap-4 p-4">
      {icon && (
        <div className="grid h-12 w-12 place-items-center rounded-xl" style={{ background: accent || '#E7F8EF', color: '#0EA55B' }}>
          {icon}
        </div>
      )}
      <div>
        <p className="text-sm text-muted">{label}</p>
        <p className="text-xl font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}
