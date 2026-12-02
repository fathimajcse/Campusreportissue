import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, LogIn, ShieldCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Alert } from '@/components/ui';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter your email and password.');
      return;
    }
    setSubmitting(true);
    try {
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) throw signInError;

      // Verify the signed-in account really is an administrator (server-side role).
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (profileError || profile?.role !== 'admin') {
        await supabase.auth.signOut();
        setError('This account does not have administrator access.');
        return;
      }
      navigate('/admin', { replace: true });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sign-in failed. Please try again.';
      setError(
        message.includes('Invalid login credentials')
          ? 'Incorrect email or password.'
          : message
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <div className="rounded-2xl border border-navy-800 bg-navy-900 p-8 shadow-xl shadow-navy-900/30">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-400">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-semibold text-white">Administrator sign-in</h1>
            <p className="text-sm text-navy-200">Restricted access for campus staff.</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="adminEmail" className="form-label-dark">
              Admin email
            </label>
            <input
              id="adminEmail"
              name="email"
              type="email"
              autoComplete="email"
              required
              className="form-input-dark"
              placeholder="admin@campus.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="adminPassword" className="form-label-dark">
              Password
            </label>
            <input
              id="adminPassword"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="form-input-dark"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <Alert kind="error">{error}</Alert>}

          <button
            type="submit"
            disabled={submitting}
            className="btn-cyan w-full justify-center"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogIn className="h-4 w-4" aria-hidden="true" />
            )}
            {submitting ? 'Verifying…' : 'Sign in as administrator'}
          </button>
        </form>

        <p className="mt-6 border-t border-navy-700 pt-4 text-center text-sm text-navy-200">
          Student?{' '}
          <Link to="/login" className="font-semibold text-cyan-400 hover:text-cyan-300">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}
