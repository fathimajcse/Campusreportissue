import { useState, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Loader2, LogOut, Menu, X, Wrench } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@/lib/types';

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  end?: boolean;
}

export default function AppLayout({
  navItems,
  children,
}: {
  navItems: NavItem[];
  children: ReactNode;
}) {
  const { profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    await supabase.auth.signOut();
    navigate('/login', { replace: true });
  }

  const nav = (
    <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-4">
      {navItems.map((item) => {
        const active = item.end
          ? location.pathname === item.to
          : location.pathname.startsWith(item.to);
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={() => setMenuOpen(false)}
            aria-current={active ? 'page' : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none ${
              active
                ? 'bg-navy-800 text-cyan-300'
                : 'text-navy-100 hover:bg-navy-800/60 hover:text-white'
            }`}
          >
            <span aria-hidden="true">{item.icon}</span>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-navy-900 lg:flex">
        <SidebarHeader />
        {nav}
        <SidebarFooter profile={profile} onSignOut={handleSignOut} signingOut={signingOut} />
      </aside>

      {/* Mobile top bar */}
      <div className="fixed inset-x-0 top-0 z-40 flex items-center justify-between bg-navy-900 px-4 py-3 lg:hidden">
        <SidebarHeader compact />
        <button
          type="button"
          className="rounded-lg p-2 text-navy-100 hover:bg-navy-800 focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
          aria-expanded={menuOpen}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMenuOpen((o) => !o)}
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {menuOpen && (
        <div className="fixed inset-0 top-[57px] z-30 bg-navy-900 lg:hidden" role="dialog" aria-modal="true">
          {nav}
          <div className="border-t border-navy-800 px-3 py-4">
            <SidebarFooter profile={profile} onSignOut={handleSignOut} signingOut={signingOut} />
          </div>
        </div>
      )}

      <main className="min-w-0 flex-1 px-4 pt-20 pb-10 sm:px-6 lg:ml-64 lg:px-8 lg:pt-8">
        {children}
      </main>
    </div>
  );
}

function SidebarHeader({ compact }: { compact?: boolean }) {
  return (
    <div className={`flex items-center gap-2.5 ${compact ? '' : 'px-5 pt-6'}`}>
      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/15 text-cyan-400">
        <Wrench className="h-5 w-5" aria-hidden="true" />
      </div>
      <span className="text-lg font-bold tracking-tight text-white">
        Campus<span className="text-cyan-400">Fix</span>
      </span>
    </div>
  );
}

function SidebarFooter({
  profile,
  onSignOut,
  signingOut,
}: {
  profile: Profile | null;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  return (
    <div className="space-y-2 border-t border-navy-800 px-3 py-4">
      <div className="px-3">
        <p className="truncate text-sm font-medium text-white">{profile?.full_name}</p>
        <p className="text-xs capitalize text-navy-300">
          {profile?.role === 'admin' ? 'Administrator' : 'Student'}
        </p>
      </div>
      <button
        type="button"
        onClick={onSignOut}
        disabled={signingOut}
        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-100 transition hover:bg-navy-800 hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:outline-none"
      >
        {signingOut ? (
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogOut className="h-4 w-4" aria-hidden="true" />
        )}
        Sign out
      </button>
    </div>
  );
}
