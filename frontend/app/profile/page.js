'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';

export default function ProfilePage() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const [profile, setProfile] = useState({ name: '', phone: '' });
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwMsg, setPwMsg] = useState('');
  const [pwError, setPwError] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    const t = localStorage.getItem('safecircle_token');
    if (!t) {
      router.push('/login');
      return;
    }
    setToken(t);
    (async () => {
      try {
        const { user } = await api.me(t);
        setProfile({ name: user.name, phone: user.phone });
      } catch (err) {
        localStorage.removeItem('safecircle_token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const saveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    setProfileMsg('');
    setSavingProfile(true);
    try {
      const { user } = await api.updateProfile(token, profile);
      // Keep the cached user (used elsewhere, e.g. group page) in sync
      const stored = JSON.parse(localStorage.getItem('safecircle_user') || 'null');
      if (stored) {
        localStorage.setItem('safecircle_user', JSON.stringify({ ...stored, name: user.name, phone: user.phone }));
      }
      setProfileMsg('Profile updated.');
    } catch (err) {
      setProfileError(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError('');
    setPwMsg('');

    if (pwForm.newPassword !== pwForm.confirmPassword) {
      setPwError('New password and confirmation do not match.');
      return;
    }

    setSavingPw(true);
    try {
      await api.changePassword(token, {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwMsg('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      setPwError(err.message);
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-ink/50">Loading profile…</div>;
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-white px-6 py-5">
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div>
            <Link href="/dashboard" className="text-xs font-medium text-ink/50 hover:text-ink">&larr; Back to dashboard</Link>
            <h1 className="font-display text-2xl font-semibold text-ink">Your profile</h1>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-6 px-6 py-10">
        <section className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Personal details</h2>
          <form onSubmit={saveProfile} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink/70">Full name</span>
              <input
                required
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full rounded-lg border border-ink/15 px-4 py-2.5 outline-none focus:border-signal"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink/70">Phone number</span>
              <input
                required
                type="tel"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                className="w-full rounded-lg border border-ink/15 px-4 py-2.5 outline-none focus:border-signal"
              />
            </label>

            {profileError && <p className="text-sm text-signal">{profileError}</p>}
            {profileMsg && <p className="text-sm font-medium text-moss">{profileMsg}</p>}

            <button
              disabled={savingProfile}
              className="rounded-full bg-ink px-6 py-2.5 text-sm font-semibold text-paper hover:bg-dusk disabled:opacity-60"
            >
              {savingProfile ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </section>

        <section className="rounded-2xl border border-ink/10 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-ink">Change password</h2>
          <form onSubmit={changePassword} className="mt-4 space-y-4">
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink/70">Current password</span>
              <input
                required
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                className="w-full rounded-lg border border-ink/15 px-4 py-2.5 outline-none focus:border-signal"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink/70">New password</span>
              <input
                required
                type="password"
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                className="w-full rounded-lg border border-ink/15 px-4 py-2.5 outline-none focus:border-signal"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-sm font-medium text-ink/70">Confirm new password</span>
              <input
                required
                type="password"
                minLength={6}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                className="w-full rounded-lg border border-ink/15 px-4 py-2.5 outline-none focus:border-signal"
              />
            </label>

            {pwError && <p className="text-sm text-signal">{pwError}</p>}
            {pwMsg && <p className="text-sm font-medium text-moss">{pwMsg}</p>}

            <button
              disabled={savingPw}
              className="rounded-full bg-signal px-6 py-2.5 text-sm font-semibold text-white hover:bg-bloom disabled:opacity-60"
            >
              {savingPw ? 'Updating…' : 'Change password'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
