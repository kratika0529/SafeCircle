'use client';

import { useState } from 'react';
import { api } from '../lib/api';

export default function SOSButton({ token, groupId }) {
  const [sending, setSending] = useState(false);
  const [sentInfo, setSentInfo] = useState(null);
  const [error, setError] = useState('');

  const triggerSOS = async () => {
    setError('');
    setSending(true);
    setSentInfo(null);

    if (!navigator.geolocation) {
      setError('Location is not available on this device.');
      setSending(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { alert, smsSentTo } = await api.sendSOS(token, {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            groupId,
          });
          setSentInfo({ alert, smsSentTo });
        } catch (err) {
          setError(err.message);
        } finally {
          setSending(false);
        }
      },
      () => {
        setError('Could not get your location. Please allow location access.');
        setSending(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  return (
    <div className="rounded-2xl border border-signal/20 bg-signal/5 p-6 text-center">
      <button
        onClick={triggerSOS}
        disabled={sending}
        className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-signal font-display text-lg font-bold text-white shadow-panel transition hover:bg-bloom active:scale-95 disabled:opacity-70"
      >
        {sending ? 'Sending…' : 'SOS'}
      </button>
      <p className="mt-4 text-sm text-ink/60">
        Sends your live location by SMS to your emergency contacts and alerts your group instantly.
      </p>
      {error && <p className="mt-3 text-sm text-signal">{error}</p>}
      {sentInfo && (
        <p className="mt-3 text-sm font-medium text-moss">
          Alert sent{sentInfo.smsSentTo?.length ? ` — SMS delivered to ${sentInfo.smsSentTo.length} contact(s)` : ''}.
        </p>
      )}
    </div>
  );
}
