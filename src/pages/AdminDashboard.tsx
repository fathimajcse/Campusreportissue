import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Clock, Inbox, Loader2, Pencil, Search, MapPin } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import {
  CATEGORIES,
  CAMPUS_BUILDINGS,
  STATUSES,
  mapsUrl,
  type Complaint,
  type ComplaintStatus,
} from '@/lib/types';
import { Alert, EmptyState, MapLink, Spinner, StatCard, StatusBadge, CategoryLabel } from '@/components/ui';

type StatusFilter = 'All' | ComplaintStatus;
type CategoryFilter = 'All' | (typeof CATEGORIES)[number];

export default function AdminDashboard() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editStatus, setEditStatus] = useState<ComplaintStatus>('Submitted');
  const [editNote, setEditNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [rowError, setRowError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const loadComplaints = useCallback(async () => {
    setLoadError(null);
    const { data, error } = await supabase
      .from('complaints')
      .select(
        'id, user_id, title, description, category, location, status, admin_note, created_at, updated_at, profiles(full_name)'
      )
      .order('created_at', { ascending: false });
    if (error) {
      setLoadError('We could not load the complaints. Please try again.');
      setComplaints([]);
      return;
    }
    setComplaints((data ?? []) as unknown as Complaint[]);
  }, []);

  useEffect(() => {
    loadComplaints().finally(() => setLoading(false));
  }, [loadComplaints]);

  const stats = useMemo(
    () => ({
      total: complaints.length,
      submitted: complaints.filter((c) => c.status === 'Submitted').length,
      inProgress: complaints.filter((c) => c.status === 'In Progress').length,
      resolved: complaints.filter((c) => c.status === 'Resolved').length,
    }),
    [complaints]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return complaints.filter((c) => {
      if (statusFilter !== 'All' && c.status !== statusFilter) return false;
      if (categoryFilter !== 'All' && c.category !== categoryFilter) return false;
      if (q) {
        const haystack = `${c.title} ${c.description} ${c.location} ${c.category} ${c.profiles?.full_name ?? ''}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, search, statusFilter, categoryFilter]);

  function startEdit(c: Complaint) {
    setRowError(null);
    setEditingId(c.id);
    setEditStatus(c.status);
    setEditNote(c.admin_note ?? '');
  }

  function cancelEdit() {
    setEditingId(null);
    setEditNote('');
    setRowError(null);
  }

  async function saveEdit(c: Complaint) {
    setSaving(true);
    setRowError(null);
    const { error } = await supabase
      .from('complaints')
      .update({ status: editStatus, admin_note: editNote.trim() || null })
      .eq('id', c.id);
    setSaving(false);
    if (error) {
      setRowError('The update could not be saved. Please try again.');
      return;
    }
    setEditingId(null);
    setFlash(`Complaint "${c.title}" was updated.`);
    await loadComplaints();
  }

  if (loading) return <Spinner label="Loading all complaints…" />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Administration dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">
          Review, filter and resolve every student complaint across campus.
        </p>
      </header>

      {flash && (
        <Alert kind="success">
          <span className="flex items-center justify-between gap-4">
            {flash}
            <button
              type="button"
              onClick={() => setFlash(null)}
              className="text-xs font-semibold underline"
            >
              Dismiss
            </button>
          </span>
        </Alert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total complaints"
          value={stats.total}
          icon={<Inbox className="h-5 w-5 text-navy-700" />}
          accent="bg-navy-100"
        />
        <StatCard
          label="Awaiting action"
          value={stats.submitted}
          icon={<ClipboardList className="h-5 w-5 text-sky-700" />}
          accent="bg-sky-100"
        />
        <StatCard
          label="In progress"
          value={stats.inProgress}
          icon={<Clock className="h-5 w-5 text-amber-700" />}
          accent="bg-amber-100"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
          accent="bg-emerald-100"
        />
      </div>

      <section aria-labelledby="all-complaints-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="all-complaints-heading" className="text-lg font-semibold text-slate-900">
            All complaints
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                className="form-input w-56 py-2 pl-9"
                placeholder="Search by student, title…"
                aria-label="Search complaints"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <select
              className="form-input w-auto py-2"
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
            >
              <option value="All">All statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              className="form-input w-auto py-2"
              aria-label="Filter by category"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategoryFilter)}
            >
              <option value="All">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loadError && <Alert kind="error">{loadError}</Alert>}

        {filtered.length === 0 ? (
          <EmptyState
            title={complaints.length === 0 ? 'No complaints yet' : 'No complaints match your filters'}
            hint={
              complaints.length === 0
                ? 'Complaints submitted by students will appear here.'
                : 'Try changing your search or filters.'
            }
          />
        ) : (
          <ul className="space-y-3">
            {filtered.map((c) => {
              const building = CAMPUS_BUILDINGS.find((b) => b.name === c.location);
              const isEditing = editingId === c.id;
              return (
                <li key={c.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{c.title}</h3>
                        <StatusBadge status={c.status} />
                      </div>
                      <p className="mt-1 text-xs font-medium text-slate-500">
                        Reported by {c.profiles?.full_name ?? 'Unknown student'}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{c.description}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-slate-500">
                        <CategoryLabel category={c.category} />
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                          {c.location}
                          {building && (
                            <>
                              {' · '}
                              <MapLink query={building.mapQuery} label="Map" />
                            </>
                          )}
                        </span>
                        <span>
                          {new Date(c.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      {c.admin_note && !isEditing && (
                        <div className="mt-3 rounded-lg border border-cyan-200 bg-cyan-50 px-3.5 py-2.5 text-sm text-navy-800">
                          <span className="font-semibold">Note:</span> {c.admin_note}
                        </div>
                      )}
                    </div>

                    {!isEditing && (
                      <button
                        type="button"
                        className="btn-secondary shrink-0 px-3 py-2 text-xs"
                        onClick={() => startEdit(c)}
                      >
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        Manage
                      </button>
                    )}
                  </div>

                  {isEditing && (
                    <div className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-4">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor={`status-${c.id}`} className="form-label">
                            Status
                          </label>
                          <select
                            id={`status-${c.id}`}
                            className="form-input"
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value as ComplaintStatus)}
                          >
                            {STATUSES.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label htmlFor={`note-${c.id}`} className="form-label">
                            Administrator note
                          </label>
                          <input
                            id={`note-${c.id}`}
                            type="text"
                            className="form-input"
                            placeholder="e.g. Technician scheduled for Friday"
                            value={editNote}
                            onChange={(e) => setEditNote(e.target.value)}
                            maxLength={500}
                          />
                        </div>
                      </div>
                      {rowError && <Alert kind="error">{rowError}</Alert>}
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          className="btn-primary px-3 py-2 text-xs"
                          onClick={() => saveEdit(c)}
                          disabled={saving}
                        >
                          {saving ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          {saving ? 'Saving…' : 'Save changes'}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary px-3 py-2 text-xs"
                          onClick={cancelEdit}
                          disabled={saving}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
