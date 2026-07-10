'use client';

import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { api } from '../../../lib/api';
import { getSocket, disconnectSocket } from '../../../lib/socket';
import SOSButton from '../../../components/SOSButton';

const MapView = dynamic(() => import('../../../components/MapView'), { ssr: false });

export default function GroupPage() {
  const { code } = useParams();
  const router = useRouter();
  const [token, setToken] = useState(null);
  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [sharing, setSharing] = useState(false);
  const [sosBanner, setSosBanner] = useState(null);
  const [mapCenter, setMapCenter] = useState(null);
  const [myUserId, setMyUserId] = useState(null);
  const watchIdRef = useRef(null);

  useEffect(() => {
    const t = localStorage.getItem('safecircle_token');
    if (!t) {
      router.push('/login');
      return;
    }
    setToken(t);
    const storedUser = JSON.parse(localStorage.getItem('safecircle_user') || 'null');
    if (storedUser) setMyUserId(storedUser.id);

    (async () => {
      // We only have the join code in the URL; find the matching group from "mine"
      const { groups } = await api.myGroups(t);
      const match = groups.find((g) => g.joinCode === code);
      if (!match) {
        router.push('/dashboard');
        return;
      }
      setGroup(match);
      setMembers(
        match.members.map((m) => ({
          userId: m._id,
          name: m.name,
          lat: m.lastLocation?.lat,
          lng: m.lastLocation?.lng,
        }))
      );

      const socket = getSocket(t);
      socket.emit('group:join', match._id);

      socket.on('location:update', ({ userId, lat, lng }) => {
        setMembers((prev) =>
          prev.map((m) => (m.userId === userId ? { ...m, lat, lng } : m))
        );
      });

      socket.on('sos:alert', ({ userName, location }) => {
        setSosBanner(`${userName} triggered an SOS alert. Location shared on the map.`);
      });

      socket.on('sos:resolved', () => {
        setSosBanner(null);
      });
    })();

    return () => {
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
      disconnectSocket();
    };
  }, [code, router]);

  const toggleSharing = () => {
    if (sharing) {
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current);
      setSharing(false);
      return;
    }

    if (!navigator.geolocation) {
      alert('Location is not available on this device/browser.');
      return;
    }
    const socket = getSocket(token);
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;

        // Update immediately so your own marker appears without waiting on the server
        setMembers((prev) =>
          prev.map((m) => (m.userId === myUserId ? { ...m, lat, lng } : m))
        );
        setMapCenter((prev) => prev || [lat, lng]);

        socket.emit('location:update', { groupId: group._id, lat, lng });
      },
      (err) => {
        console.error(err);
        alert('Could not get your location. Check that location access is allowed for this site.');
      },
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
    setSharing(true);
  };

  if (!group) return <div className="flex min-h-screen items-center justify-center text-ink/50">Loading circle…</div>;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-ink/10 bg-white px-6 py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <div>
            <Link href="/dashboard" className="text-xs font-medium text-ink/50 hover:text-ink">&larr; Back</Link>
            <h1 className="font-display text-2xl font-semibold text-ink">{group.name}</h1>
          </div>
          <button
            onClick={toggleSharing}
            className={`rounded-full px-5 py-2 text-sm font-semibold transition ${
              sharing ? 'bg-moss text-white hover:bg-moss/90' : 'border border-ink/20 text-ink hover:border-ink/40'
            }`}
          >
            {sharing ? 'Sharing location' : 'Share my location'}
          </button>
        </div>
      </header>

      {sosBanner && (
        <div className="bg-signal px-6 py-3 text-center text-sm font-semibold text-white">{sosBanner}</div>
      )}

      <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-6 py-6 md:grid-cols-3">
        <div className="h-[420px] overflow-hidden rounded-2xl border border-ink/10 md:col-span-2 md:h-full">
          <MapView members={members} center={mapCenter} />
        </div>

        <div className="space-y-6">
          <SOSButton token={token} groupId={group._id} />

          <div className="rounded-2xl border border-ink/10 bg-white p-6">
            <h2 className="font-display text-lg font-semibold text-ink">Members</h2>
            <ul className="mt-3 space-y-2">
              {members.map((m) => (
                <li key={m.userId} className="flex items-center justify-between text-sm">
                  <span className="text-ink/80">{m.name}</span>
                  <span className={m.lat ? 'text-moss' : 'text-ink/30'}>
                    {m.lat ? 'Live' : 'No location yet'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}
