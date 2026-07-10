'use client';

import { useEffect, useRef, useState } from 'react';

const LOW_BATTERY_THRESHOLD = 0.2; // 20%

/**
 * Watches the device's battery level (where the browser supports the
 * Battery Status API — mainly Chrome/Edge on Android and desktop; Safari
 * and Firefox don't support it, so this quietly does nothing there).
 *
 * Emits a single 'battery:low' socket event the moment the level drops
 * below the threshold while unplugged, then stays quiet until the phone
 * is charged back up or plugged in, so the group isn't spammed with
 * repeated alerts.
 */
export function useBatteryMonitor(socket, groupId) {
  const [level, setLevel] = useState(null); // 0–1, or null if unsupported
  const [charging, setCharging] = useState(null);
  const hasAlertedRef = useRef(false);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.getBattery) return;

    let battery;
    let cancelled = false;

    const handleChange = () => {
      if (!battery || cancelled) return;
      setLevel(battery.level);
      setCharging(battery.charging);

      if (battery.level < LOW_BATTERY_THRESHOLD && !battery.charging) {
        if (!hasAlertedRef.current && socket && groupId) {
          hasAlertedRef.current = true;
          socket.emit('battery:low', { groupId, level: battery.level });
        }
      } else {
        // Reset once charged/back above threshold so a future dip alerts again
        hasAlertedRef.current = false;
      }
    };

    navigator.getBattery().then((b) => {
      if (cancelled) return;
      battery = b;
      handleChange();
      battery.addEventListener('levelchange', handleChange);
      battery.addEventListener('chargingchange', handleChange);
    });

    return () => {
      cancelled = true;
      if (battery) {
        battery.removeEventListener('levelchange', handleChange);
        battery.removeEventListener('chargingchange', handleChange);
      }
    };
  }, [socket, groupId]);

  return { level, charging };
}
