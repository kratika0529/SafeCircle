'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { token, user } = await api.signup(form);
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
        <h1 className="font-display text-3xl font-semibold text-ink">Start your circle</h1>
        <p className="mt-2 text-sm text-ink/60">Takes less than a minute.</p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field label="Full name" name="name" value={form.name} onChange={onChange} />
          <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} />
          <Field label="Phone number" name="phone" type="tel" value={form.phone} onChange={onChange} />
          <Field
            label="Password"
            name="password"
            type="password"
            value={form.password}
            onChange={onChange}
          />

          {error && <p className="text-sm text-signal">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-signal py-3 font-semibold text-white transition hover:bg-bloom disabled:opacity-60"
          >
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-ink/60">
          Already have a circle?{' '}
          <Link href="/login" className="font-semibold text-ink">Log in</Link>
        </p>
      </div>
    </div>
  );
}

function Field({ label, name, type = 'text', value, onChange }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-ink/70">{label}</span>
      <input
        required
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        className="w-full rounded-lg border border-ink/15 px-4 py-2.5 text-ink outline-none focus:border-signal"
      />
    </label>
  );
}
