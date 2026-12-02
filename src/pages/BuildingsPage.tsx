import { MapPin } from 'lucide-react';
import { CAMPUS_BUILDINGS, mapsUrl } from '@/lib/types';

export default function BuildingsPage() {
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Campus buildings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Open any campus building in Google Maps to include an exact location with your report.
        </p>
      </header>

      <ul className="grid gap-3 sm:grid-cols-2">
        {CAMPUS_BUILDINGS.map((b) => (
          <li key={b.name} className="card flex items-center justify-between gap-4 p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy-100 text-navy-700">
                <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <span className="font-medium text-slate-900">{b.name}</span>
            </div>
            <a
              href={mapsUrl(b.mapQuery)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary shrink-0 px-3 py-2 text-xs"
            >
              Open in Google Maps <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
