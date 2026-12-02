import { Wrench } from 'lucide-react';

export default function ConfigErrorScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy-900 px-6">
      <div className="max-w-md rounded-2xl border border-navy-700 bg-navy-800 p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
          <Wrench className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-white">Database not connected</h1>
        <p className="mt-2 text-sm leading-relaxed text-navy-200">
          CampusFix cannot reach its database because the connection settings are missing.
          Open the project's database settings and reconnect Supabase, then reload this page.
        </p>
      </div>
    </div>
  );
}
