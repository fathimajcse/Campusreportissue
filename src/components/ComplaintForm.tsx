import { useEffect, useState, type FormEvent } from 'react';
import { Loader2, Save, X } from 'lucide-react';
import {
  CATEGORIES,
  CAMPUS_BUILDINGS,
  mapsUrl,
  type Complaint,
} from '@/lib/types';
import { Alert } from '@/components/ui';

export interface ComplaintFormValues {
  title: string;
  description: string;
  category: string;
  location: string;
}

export default function ComplaintForm({
  initial,
  submitting,
  errorMessage,
  submitLabel,
  onSubmit,
  onCancel,
}: {
  initial?: Partial<Complaint>;
  submitting: boolean;
  errorMessage: string | null;
  submitLabel: string;
  onSubmit: (values: ComplaintFormValues) => void;
  onCancel?: () => void;
}) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [category, setCategory] = useState<string>(initial?.category ?? CATEGORIES[0]);
  const [location, setLocation] = useState<string>(initial?.location ?? CAMPUS_BUILDINGS[0].name);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setTitle(initial?.title ?? '');
    setDescription(initial?.description ?? '');
    setCategory(initial?.category ?? CATEGORIES[0]);
    setLocation(initial?.location ?? CAMPUS_BUILDINGS[0].name);
  }, [initial]);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setValidationError(null);
    if (title.trim().length < 5) {
      setValidationError('The title must be at least 5 characters so administrators can identify the issue.');
      return;
    }
    if (description.trim().length < 20) {
      setValidationError('Please describe the issue in at least 20 characters so it can be acted upon.');
      return;
    }
    onSubmit({
      title: title.trim(),
      description: description.trim(),
      category,
      location,
    });
  }

  const selectedBuilding = CAMPUS_BUILDINGS.find((b) => b.name === location);

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div>
        <label htmlFor="complaint-title" className="form-label">
          Title <span className="text-rose-600" aria-hidden="true">*</span>
        </label>
        <input
          id="complaint-title"
          type="text"
          className="form-input"
          placeholder="e.g. Broken projector in Room 204"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          required
          aria-required="true"
        />
      </div>

      <div>
        <label htmlFor="complaint-description" className="form-label">
          Description <span className="text-rose-600" aria-hidden="true">*</span>
        </label>
        <textarea
          id="complaint-description"
          rows={5}
          className="form-input resize-y"
          placeholder="Describe the problem, where exactly it is, and since when you noticed it."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
          required
          aria-required="true"
        />
        <p className="mt-1 text-xs text-slate-500">{description.length}/2000 characters</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="complaint-category" className="form-label">
            Category <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <select
            id="complaint-category"
            className="form-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            required
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="complaint-location" className="form-label">
            Building / location <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <select
            id="complaint-location"
            className="form-input"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          >
            {CAMPUS_BUILDINGS.map((b) => (
              <option key={b.name} value={b.name}>
                {b.name}
              </option>
            ))}
          </select>
          {selectedBuilding && (
            <p className="mt-1.5 text-xs">
              <a
                href={mapsUrl(selectedBuilding.mapQuery)}
                target="_blank"
                rel="noopener noreferrer"
                className="text-cyan-700 underline decoration-cyan-300 underline-offset-2 hover:text-cyan-900"
              >
                Preview this location in Google Maps <span aria-hidden="true">↗</span>
              </a>
            </p>
          )}
        </div>
      </div>

      {(validationError || errorMessage) && (
        <Alert kind="error">{validationError ?? errorMessage}</Alert>
      )}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="h-4 w-4" aria-hidden="true" />
          )}
          {submitting ? 'Saving…' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-secondary" disabled={submitting}>
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
