'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Leaflet's default marker icons reference image files that don't resolve
// correctly when bundled by Next.js — this rebuilds them from a CDN instead.
const icon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

// MapContainer only reads `center` on first render. This listens for changes
// (e.g. once the browser gives us a GPS fix) and pans the existing map to it.
function Recenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.setView(center, 15);
  }, [center, map]);
  return null;
}

export default function MapView({ members, center }) {
  const fallbackCenter = center || [20.5937, 78.9629]; // India, sensible default

  return (
    <MapContainer center={fallbackCenter} zoom={members.length ? 13 : 4} style={{ height: '100%', width: '100%' }}>
      <Recenter center={center} />
      <TileLayer
        attribution='&copy; OpenStreetMap contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {members.map((m) =>
        m.lat && m.lng ? (
          <Marker key={m.userId} position={[m.lat, m.lng]} icon={icon}>
            <Popup>{m.name}</Popup>
          </Marker>
        ) : null
      )}
    </MapContainer>
  );
}
