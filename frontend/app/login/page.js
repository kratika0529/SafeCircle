'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.login(form);
      localStorage.setItem('safecircle_token', token);
      localStorage.setItem('safecircle_user', JSON.stringify(user));
      router.push('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-paper px-6">
      <div className="w-full max-w-md rounded-2xl border border-ink/10 bg-white p-8 shadow-panel">
        <h1 className="font-display text-3xl font-semibold text-ink">Welcome back</h1>
        <p className="mt-2 text-sm text-ink/60">Your circle has been keeping watch.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink/70">Email</span>
            <input
              required
              type="email"
              name="email"
              value={form.email}
              onChange={onChange}
              className="w-full rounded-lg border border-ink/15 px-4 py-2.5 text-ink outline-none focus:border-signal"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium text-ink/70">Password</span>
            <input
              required
              type="password"
              name="password"
              value={form.password}
              onChange={onChange}
              className="w-full rounded-lg border border-ink/15 px-4 py-2.5 text-ink outline-none focus:border-signal"
            />
          </label>

          {error && <p className="text-sm text-signal">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-ink py-3 font-semibold text-paper transition hover:bg-dusk disabled:opacity-60"
          >
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          New here?{' '}
          <Link href="/signup" className="font-semibold text-ink">Create a circle</Link>
        </p>
      </div>
    </div>
  );
}
