import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import type { ComplaintStatus } from '@/lib/types';

export const STATUS_STYLES: Record<ComplaintStatus, { badge: string; dot: string }> = {
  Submitted: { badge: 'bg-sky-50 text-sky-700 border-sky-200', dot: 'bg-sky-500' },
  'In Progress': { badge: 'bg-amber-50 text-amber-800 border-amber-200', dot: 'bg-amber-500' },
  Resolved: { badge: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' },
  Rejected: { badge: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
};

export function StatusBadge({ status }: { status: ComplaintStatus }) {
  const s = STATUS_STYLES[status] ?? STATUS_STYLES.Submitted;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${s.badge}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {status}
    </span>
  );
}

const CATEGORY_ICONS: Record<string, string> = {
  Electrical: '⚡',
  Plumbing: '🚰',
  Furniture: '🪑',
  Cleanliness: '🧹',
  Internet: '📶',
  Other: '📋',
};

export function CategoryLabel({ category }: { category: string }) {
  return (
    <span className="inline-flex items-center gap-1 text-sm text-slate-600">
      <span aria-hidden="true">{CATEGORY_ICONS[category] ?? '📋'}</span>
      {category}
    </span>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-12 text-slate-500" role="status">
      <Loader2 className="h-5 w-5 animate-spin text-cyan-600" aria-hidden="true" />
      <span>{label ?? 'Loading…'}</span>
    </div>
  );
}

export function Alert({
  kind,
  children,
}: {
  kind: 'success' | 'error' | 'info';
  children: ReactNode;
}) {
  const styles = {
    success: 'bg-emerald-50 border-emerald-300 text-emerald-800',
    error: 'bg-rose-50 border-rose-300 text-rose-800',
    info: 'bg-sky-50 border-sky-300 text-sky-800',
  }[kind];
  const role = kind === 'error' ? 'alert' : 'status';
  return (
    <div role={role} className={`rounded-lg border px-4 py-3 text-sm ${styles}`}>
      {children}
    </div>
  );
}

export function EmptyState({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center">
      <p className="font-medium text-slate-700">{title}</p>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
    </div>
  );
}

export function StatCard({
  label,
  value,
  icon,
  accent,
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  accent: string;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${accent}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function MapLink({ query, label }: { query: string; label?: string }) {
  return (
    <a
      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-sm font-medium text-cyan-700 underline decoration-cyan-300 underline-offset-2 transition hover:text-cyan-900 hover:decoration-cyan-600"
    >
      {label ?? 'Open in Google Maps'}
      <span aria-hidden="true">↗</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
