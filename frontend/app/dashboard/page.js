'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '../../lib/api';
import SOSButton from '../../components/SOSButton';

export default function DashboardPage() {
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [groups, setGroups] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [contacts, setContacts] = useState([{ name: '', phone: '', relation: '' }]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);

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
        setUser(user);
        setContacts(user.emergencyContacts?.length ? user.emergencyContacts : [{ name: '', phone: '', relation: '' }]);
        const { groups } = await api.myGroups(t);
        setGroups(groups);
      } catch (err) {
        localStorage.removeItem('safecircle_token');
        router.push('/login');
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  const refreshGroups = async (t) => {
    const { groups } = await api.myGroups(t);
    setGroups(groups);
  };

  const createGroup = async (e) => {
    e.preventDefault();
    if (!groupName.trim()) return;
    const { group } = await api.createGroup(token, groupName.trim());
    setGroupName('');
    setMessage(`Circle created! Share this join code: ${group.joinCode}`);
    refreshGroups(token);
  };

  const joinGroup = async (e) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    await api.joinGroup(token, joinCode.trim());
    setJoinCode('');
    setMessage('Joined circle successfully.');
    refreshGroups(token);
  };

  const updateContact = (i, field, value) => {
    const next = [...contacts];
    next[i] = { ...next[i], [field]: value };
    setContacts(next);
  };

  const addContactRow = () => setContacts([...contacts, { name: '', phone: '', relation: '' }]);

  const saveContacts = async (e) => {
    e.preventDefault();
    const cleaned = contacts.filter((c) => c.name && c.phone);
    const { user } = await api.updateContacts(token, cleaned);
    setContacts(user.emergencyContacts.length ? user.emergencyContacts : [{ name: '', phone: '', relation: '' }]);
    setMessage('Emergency contacts saved.');
  };

  const logout = () => {
    localStorage.removeItem('safecircle_token');
    localStorage.removeItem('safecircle_user');
    router.push('/');
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-ink/50">Loading your circle…</div>;
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-ink/10 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <div>
            <p className="font-display text-xl font-semibold text-ink">SafeCircle</p>
            <p className="text-sm text-ink/50">Hi, {user?.name}</p>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/profile" className="text-sm font-medium text-ink/60 hover:text-ink">
              Profile
            </Link>
            <button onClick={logout} className="text-sm font-medium text-ink/60 hover:text-signal">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {message && (
          <div className="mb-6 rounded-lg border border-moss/30 bg-moss/10 px-4 py-3 text-sm text-moss">
            {message}
          </div>
        )}

        <div className="grid gap-8 md:grid-cols-3">
          <div className="md:col-span-1">
            <SOSButton token={token} groupId={groups[0]?._id} />
          </div>

          <div className="space-y-6 md:col-span-2">
            <section className="rounded-2xl border border-ink/10 bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-ink">Your circles</h2>
              {groups.length === 0 ? (
                <p className="mt-2 text-sm text-ink/60">You haven&apos;t joined a circle yet.</p>
              ) : (
                <ul className="mt-4 space-y-2">
                  {groups.map((g) => (
                    <li key={g._id}>
                      <Link
                        href={`/group/${g.joinCode}`}
                        className="flex items-center justify-between rounded-lg border border-ink/10 px-4 py-3 hover:border-signal/40"
                      >
                        <span className="font-medium text-ink">{g.name}</span>
                        <span className="text-xs font-mono text-ink/40">{g.joinCode}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <form onSubmit={createGroup} className="space-y-2">
                  <label className="block text-sm font-medium text-ink/70">Create a circle</label>
                  <input
                    value={groupName}
                    onChange={(e) => setGroupName(e.target.value)}
                    placeholder="e.g. College Roommates"
                    className="w-full rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-signal"
                  />
                  <button className="w-full rounded-full bg-ink py-2 text-sm font-semibold text-paper hover:bg-dusk">
                    Create
                  </button>
                </form>
                <form onSubmit={joinGroup} className="space-y-2">
                  <label className="block text-sm font-medium text-ink/70">Join with a code</label>
                  <input
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value)}
                    placeholder="e.g. 7GX3QKD"
                    className="w-full rounded-lg border border-ink/15 px-3 py-2 text-sm uppercase outline-none focus:border-signal"
                  />
                  <button className="w-full rounded-full border border-ink/20 py-2 text-sm font-semibold text-ink hover:border-ink/40">
                    Join
                  </button>
                </form>
              </div>
            </section>

            <section className="rounded-2xl border border-ink/10 bg-white p-6">
              <h2 className="font-display text-xl font-semibold text-ink">Emergency contacts</h2>
              <p className="mt-1 text-sm text-ink/60">These numbers get an SMS the moment you press SOS.</p>

              <form onSubmit={saveContacts} className="mt-4 space-y-3">
                {contacts.map((c, i) => (
                  <div key={i} className="grid grid-cols-3 gap-2">
                    <input
                      value={c.name}
                      onChange={(e) => updateContact(i, 'name', e.target.value)}
                      placeholder="Name"
                      className="rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-signal"
                    />
                    <input
                      value={c.phone}
                      onChange={(e) => updateContact(i, 'phone', e.target.value)}
                      placeholder="+1 555 123 4567"
                      className="rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-signal"
                    />
                    <input
                      value={c.relation}
                      onChange={(e) => updateContact(i, 'relation', e.target.value)}
                      placeholder="Relation (optional)"
                      className="rounded-lg border border-ink/15 px-3 py-2 text-sm outline-none focus:border-signal"
                    />
                  </div>
                ))}
                <div className="flex gap-3">
                  <button type="button" onClick={addContactRow} className="text-sm font-medium text-ink/60 hover:text-ink">
                    + Add another
                  </button>
                  <button className="ml-auto rounded-full bg-signal px-5 py-2 text-sm font-semibold text-white hover:bg-bloom">
                    Save contacts
                  </button>
                </div>
              </form>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
