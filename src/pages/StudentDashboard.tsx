import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ClipboardList,
  FilePlus2,
  History,
  Loader2,
  MapPin,
  Pencil,
  Search,
  Send,
  Trash2,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import {
  CATEGORIES,
  CAMPUS_BUILDINGS,
  STATUSES,
  mapsUrl,
  type Complaint,
  type ComplaintStatus,
} from '@/lib/types';
import { Alert, EmptyState, MapLink, Spinner, StatCard, StatusBadge, CategoryLabel } from '@/components/ui';
import ComplaintForm from '@/components/ComplaintForm';

type FormView = { mode: 'closed' } | { mode: 'new' } | { mode: 'edit'; complaint: Complaint };
type StatusFilter = 'All' | ComplaintStatus;
type CategoryFilter = 'All' | (typeof CATEGORIES)[number];

export default function StudentDashboard() {
  const { profile } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [formView, setFormView] = useState<FormView>({ mode: 'closed' });
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [flash, setFlash] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const formRef = useRef<HTMLDivElement>(null);

  const loadComplaints = useCallback(async () => {
    setLoadError(null);
    const { data, error } = await supabase
      .from('complaints')
      .select('id, user_id, title, description, category, location, status, admin_note, created_at, updated_at')
      .order('created_at', { ascending: false });
    if (error) {
      setLoadError('We could not load your complaints. Please try again.');
      setComplaints([]);
      return;
    }
    setComplaints((data ?? []) as Complaint[]);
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
        const haystack = `${c.title} ${c.description} ${c.location} ${c.category}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [complaints, search, statusFilter, categoryFilter]);

  async function handleSubmit(values: {
    title: string;
    description: string;
    category: string;
    location: string;
  }) {
    setSaving(true);
    setFormError(null);
    const { error } = await supabase.from('complaints').insert({
      title: values.title,
      description: values.description,
      category: values.category,
      location: values.location,
    });
    setSaving(false);
    if (error) {
      setFormError('Your complaint could not be saved. Please try again.');
      return;
    }
    setFormView({ mode: 'closed' });
    setFlash('Your complaint was submitted successfully.');
    await loadComplaints();
  }

  async function handleEdit(values: {
    title: string;
    description: string;
    category: string;
    location: string;
  }) {
    if (formView.mode !== 'edit') return;
    setSaving(true);
    setFormError(null);
    const { error } = await supabase
      .from('complaints')
      .update({
        title: values.title,
        description: values.description,
        category: values.category,
        location: values.location,
      })
      .eq('id', formView.complaint.id);
    setSaving(false);
    if (error) {
      setFormError(
        error.message.includes('processed')
          ? 'This complaint is already being processed by an administrator and can no longer be edited.'
          : 'Your changes could not be saved. Please try again.'
      );
      return;
    }
    setFormView({ mode: 'closed' });
    setFlash('Your complaint was updated.');
    await loadComplaints();
  }

  async function handleDelete(complaint: Complaint) {
    if (!window.confirm(`Delete "${complaint.title}"? This cannot be undone.`)) return;
    setDeletingId(complaint.id);
    const { error } = await supabase.from('complaints').delete().eq('id', complaint.id);
    setDeletingId(null);
    if (error) {
      setFlash('This complaint is already being processed and can no longer be deleted.');
      return;
    }
    setFlash('Your complaint was deleted.');
    await loadComplaints();
  }

  function openNewForm() {
    setFormError(null);
    setFormView({ mode: 'new' });
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }

  function openEditForm(complaint: Complaint) {
    setFormError(null);
    setFormView({ mode: 'edit', complaint });
    requestAnimationFrame(() =>
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    );
  }

  if (loading) return <Spinner label="Loading your complaints…" />;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Hello, {profile?.full_name?.split(' ')[0] ?? 'there'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Report campus maintenance problems and track their progress.
          </p>
        </div>
        <button type="button" onClick={openNewForm} className="btn-cyan">
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          New complaint
        </button>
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
          icon={<ClipboardList className="h-5 w-5 text-navy-700" />}
          accent="bg-navy-100"
        />
        <StatCard
          label="Submitted"
          value={stats.submitted}
          icon={<Send className="h-5 w-5 text-sky-700" />}
          accent="bg-sky-100"
        />
        <StatCard
          label="In progress"
          value={stats.inProgress}
          icon={<Loader2 className="h-5 w-5 text-amber-700" />}
          accent="bg-amber-100"
        />
        <StatCard
          label="Resolved"
          value={stats.resolved}
          icon={<CheckCircle2 className="h-5 w-5 text-emerald-700" />}
          accent="bg-emerald-100"
        />
      </div>

      <div ref={formRef} className="scroll-mt-24">
        {formView.mode === 'new' && (
          <section className="card p-6" aria-labelledby="new-complaint-heading">
            <h2 id="new-complaint-heading" className="mb-4 text-lg font-semibold text-slate-900">
              Submit a new complaint
            </h2>
            <ComplaintForm
              submitting={saving}
              errorMessage={formError}
              submitLabel="Submit complaint"
              onSubmit={handleSubmit}
              onCancel={() => setFormView({ mode: 'closed' })}
            />
          </section>
        )}
        {formView.mode === 'edit' && (
          <section className="card p-6" aria-labelledby="edit-complaint-heading">
            <h2 id="edit-complaint-heading" className="mb-4 text-lg font-semibold text-slate-900">
              Edit complaint
            </h2>
            <ComplaintForm
              initial={formView.complaint}
              submitting={saving}
              errorMessage={formError}
              submitLabel="Save changes"
              onSubmit={handleEdit}
              onCancel={() => setFormView({ mode: 'closed' })}
            />
          </section>
        )}
      </div>

      <section aria-labelledby="recent-complaints-heading" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-complaints-heading" className="text-lg font-semibold text-slate-900">
            Your complaints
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
                placeholder="Search complaints…"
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
                ? 'Use the "New complaint" button to report your first campus issue.'
                : 'Try changing your search or filters.'
            }
          />
        ) : (
          <ul className="space-y-3">
            {filtered.map((c) => {
              const editable = c.status === 'Submitted';
              const building = CAMPUS_BUILDINGS.find((b) => b.name === c.location);
              return (
                <li key={c.id} className="card p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-slate-900">{c.title}</h3>
                        <StatusBadge status={c.status} />
                      </div>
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
                        <span className="inline-flex items-center gap-1">
                          <History className="h-3.5 w-3.5" aria-hidden="true" />
                          {new Date(c.created_at).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                      {c.admin_note && (
                        <div className="mt-3 rounded-lg border border-cyan-200 bg-cyan-50 px-3.5 py-2.5 text-sm text-navy-800">
                          <span className="font-semibold">Administrator note:</span> {c.admin_note}
                        </div>
                      )}
                    </div>
                    {editable && (
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          className="btn-secondary px-3 py-2 text-xs"
                          onClick={() => openEditForm(c)}
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                          Edit
                        </button>
                        <button
                          type="button"
                          className="btn-danger px-3 py-2 text-xs"
                          onClick={() => handleDelete(c)}
                          disabled={deletingId === c.id}
                        >
                          {deletingId === c.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          )}
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
