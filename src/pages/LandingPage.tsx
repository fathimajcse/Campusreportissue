import { Link } from 'react-router-dom';
import { ArrowRight, ClipboardList, MapPin, ShieldCheck, Wrench } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-navy-900 text-white">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
            <Wrench className="h-5 w-5" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight">
            Campus<span className="text-cyan-400">Fix</span>
          </span>
        </div>
        <nav className="flex items-center gap-3" aria-label="Account">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-sm font-semibold text-navy-100 transition hover:bg-navy-800 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
          >
            Sign in
          </Link>
          <Link to="/register" className="btn-cyan">
            Get started
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6 pb-24">
        <section className="py-16 text-center sm:py-24">
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">
            Report campus issues.
            <span className="block text-cyan-400">Track them to resolution.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-navy-200">
            CampusFix lets students report maintenance problems — electrical, plumbing, furniture,
            cleanliness, internet — and follow every repair from submission to resolution.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link to="/register" className="btn-cyan px-6 py-3 text-base">
              Report an issue
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-2 rounded-lg border border-navy-600 px-6 py-3 text-base font-semibold text-navy-100 transition hover:bg-navy-800 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Administrator sign-in
            </Link>
          </div>
        </section>

        <section className="grid gap-5 sm:grid-cols-3" aria-label="Features">
          {[
            {
              icon: <ClipboardList className="h-5 w-5 text-cyan-400" aria-hidden="true" />,
              title: 'Submit and track',
              text: 'File complaints in seconds and watch their status change in real time, with administrator notes on every update.',
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-cyan-400" aria-hidden="true" />,
              title: 'Private by default',
              text: 'Students see only their own complaints. Administrators manage everything through verified, role-based access.',
            },
            {
              icon: <MapPin className="h-5 w-5 text-cyan-400" aria-hidden="true" />,
              title: 'Location aware',
              text: 'Pick the exact campus building and open it in Google Maps so facilities find the problem faster.',
            },
          ].map((f) => (
            <div key={f.title} className="rounded-xl border border-navy-700 bg-navy-800/60 p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/15">
                {f.icon}
              </div>
              <h2 className="mt-4 text-lg font-semibold">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-200">{f.text}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-navy-800 py-6 text-center text-sm text-navy-300">
        CampusFix — Smart Campus Issue Reporting and Management
      </footer>
    </div>
  );
}
