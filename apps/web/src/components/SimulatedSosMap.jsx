'use client';

import React, { useState } from 'react';
import {
  MapPin,
  Ambulance,
  Navigation,
  ZoomIn,
  ZoomOut,
  Crosshair,
  Layers,
  Radio
} from 'lucide-react';

const EMS_BASE_COORDS = { lat: 13.0604, lng: 80.2496 };

function computeHaversineKm(a, b) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const earthR = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  return 2 * earthR * Math.asin(Math.sqrt(h));
}

export default function SimulatedSosMap({
  coords = { lat: 13.0827, lng: 80.2707 },
  vehicleId = 'AMB-GLUCO-108',
  etaMinutes = 8,
  dispatched = false
}) {
  const [zoomLevel, setZoomLevel] = useState(1.0);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [mapMode, setMapMode] = useState('vector'); // 'vector' | 'osm'

  const safeCoords = {
    lat: typeof coords?.lat === 'number' ? coords.lat : 13.0827,
    lng: typeof coords?.lng === 'number' ? coords.lng : 80.2707
  };

  const totalDistanceKm = computeHaversineKm(EMS_BASE_COORDS, safeCoords);
  const clampedEta = Math.max(1, Number(etaMinutes) || 8);
  const routeProgress = dispatched
    ? Math.min(0.9, Math.max(0.22, 1 - clampedEta / 10))
    : 0.25;
  const remainingKm = Math.max(0.2, totalDistanceKm * (1 - routeProgress)).toFixed(2);

  // Route polyline waypoints in SVG coordinate space (640 x 300)
  const routePoints = [
    { x: 96, y: 232 },
    { x: 205, y: 215 },
    { x: 270, y: 158 },
    { x: 405, y: 138 },
    { x: 528, y: 74 }
  ];

  // Interpolate ambulance coordinates along waypoints
  const segmentFloat = routeProgress * (routePoints.length - 1);
  const segIndex = Math.min(routePoints.length - 2, Math.floor(segmentFloat));
  const segT = segmentFloat - segIndex;
  const pStart = routePoints[segIndex];
  const pEnd = routePoints[segIndex + 1];
  const ambX = pStart.x + (pEnd.x - pStart.x) * segT;
  const ambY = pStart.y + (pEnd.y - pStart.y) * segT;

  const baseW = 640;
  const baseH = 300;
  const viewW = baseW / zoomLevel;
  const viewH = baseH / zoomLevel;
  const viewX = (baseW - viewW) / 2 + panOffset.x;
  const viewY = (baseH - viewH) / 2 + panOffset.y;

  const googleMapsKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const osmBbox = `${(safeCoords.lng - 0.025).toFixed(4)},${(safeCoords.lat - 0.018).toFixed(4)},${(safeCoords.lng + 0.025).toFixed(4)},${(safeCoords.lat + 0.018).toFixed(4)}`;
  const embedSrc = googleMapsKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(googleMapsKey)}&q=${safeCoords.lat},${safeCoords.lng}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${osmBbox}&layer=mapnik&marker=${safeCoords.lat},${safeCoords.lng}`;

  const handleZoomIn = () => setZoomLevel((z) => Math.min(2.0, Math.round((z + 0.25) * 100) / 100));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(0.75, Math.round((z - 0.25) * 100) / 100));
  const handleRecenter = () => {
    setZoomLevel(1.0);
    setPanOffset({ x: 0, y: 0 });
  };

  return (
    <div
      data-testid="simulated-sos-map"
      className="rounded-xl border border-slate-700 bg-slate-950 text-slate-100 overflow-hidden shadow-inner"
    >
      {/* Top Dispatch Map Control Bar */}
      <div className="px-4 py-3 bg-slate-900/95 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 text-[10px] font-bold uppercase tracking-wider">
            <Radio className="w-3 h-3 animate-pulse" aria-hidden="true" />
            <span>SIMULATED GPS TELEMETRY — NO REAL DISPATCH</span>
          </span>
          <span className="text-xs font-mono font-semibold text-slate-300">
            Unit {vehicleId}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Map Mode Toggle */}
          <div className="inline-flex rounded-lg border border-slate-700 bg-slate-800 p-0.5 mr-1">
            <button
              type="button"
              onClick={() => setMapMode('vector')}
              aria-pressed={mapMode === 'vector'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                mapMode === 'vector'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Layers className="w-3 h-3" aria-hidden="true" />
              <span>Vector Route</span>
            </button>
            <button
              type="button"
              onClick={() => setMapMode('osm')}
              aria-pressed={mapMode === 'osm'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors ${
                mapMode === 'osm'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Navigation className="w-3 h-3" aria-hidden="true" />
              <span>{googleMapsKey ? 'Google Map' : 'OpenStreetMap'}</span>
            </button>
          </div>

          {mapMode === 'vector' && (
            <>
              <button
                type="button"
                onClick={handleZoomIn}
                aria-label="Zoom in dispatch map"
                className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleZoomOut}
                aria-label="Zoom out dispatch map"
                className="p-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleRecenter}
                aria-label="Recenter dispatch map"
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg border border-slate-700 bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 transition-colors"
              >
                <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Recenter</span>
              </button>
              <span className="text-[11px] font-mono text-slate-400 ml-1" data-testid="map-zoom-label">
                {Math.round(zoomLevel * 100)}%
              </span>
            </>
          )}
        </div>
      </div>

      {/* Map Viewport */}
      {mapMode === 'vector' ? (
        <div className="relative bg-slate-950">
          <svg
            viewBox={`${viewX} ${viewY} ${viewW} ${viewH}`}
            className="w-full h-64 sm:h-72 block select-none"
            role="img"
            aria-label={`Simulated EMS dispatch route map from Metro EMS Base to patient location at ${safeCoords.lat.toFixed(4)} N, ${safeCoords.lng.toFixed(4)} E`}
          >
            <defs>
              <pattern id="grid-small" width="32" height="32" patternUnits="userSpaceOnUse">
                <path
                  d="M 32 0 L 0 0 0 32"
                  fill="none"
                  stroke="#1e293b"
                  strokeWidth="0.8"
                />
              </pattern>
              <pattern id="grid-major" width="128" height="128" patternUnits="userSpaceOnUse">
                <rect width="128" height="128" fill="url(#grid-small)" />
                <path
                  d="M 128 0 L 0 0 0 128"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
              </pattern>
            </defs>

            {/* Tactical Map Background */}
            <rect width="640" height="300" fill="#0f172a" />
            <rect width="640" height="300" fill="url(#grid-major)" />

            {/* Stylized Urban Arterial Roads & District Blocks */}
            <g stroke="#1e293b" strokeWidth="10" fill="none" strokeLinecap="round">
              <path d="M 0 150 L 640 120" />
              <path d="M 270 0 L 290 300" />
              <path d="M 90 280 L 560 45" />
            </g>
            <g stroke="#334155" strokeWidth="2" fill="none" strokeDasharray="6 6">
              <path d="M 0 150 L 640 120" />
              <path d="M 270 0 L 290 300" />
            </g>

            {/* Subtle District Water / Park Zones */}
            <rect x="34" y="34" width="110" height="65" rx="8" fill="#064e3b" opacity="0.28" />
            <rect x="445" y="185" width="145" height="82" rx="8" fill="#1e3a8a" opacity="0.22" />

            {/* Full Planned EMS Route Polyline */}
            <polyline
              points={routePoints.map((p) => `${p.x},${p.y}`).join(' ')}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="8 6"
              opacity="0.85"
            />

            {/* Traversed Route Highlight */}
            <line
              x1={routePoints[0].x}
              y1={routePoints[0].y}
              x2={ambX}
              y2={ambY}
              stroke="#10b981"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.95"
            />

            {/* EMS Base Station Marker */}
            <g transform={`translate(${routePoints[0].x}, ${routePoints[0].y})`}>
              <circle r="10" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              <circle r="4" fill="#38bdf8" />
              <rect x="-46" y="14" width="96" height="20" rx="4" fill="#0f172a" stroke="#334155" />
              <text
                x="2"
                y="27"
                textAnchor="middle"
                fill="#bae6fd"
                fontSize="9"
                fontWeight="700"
                fontFamily="monospace"
              >
                EMS BASE (SIM)
              </text>
            </g>

            {/* Patient Target Location Pin */}
            <g transform={`translate(${routePoints[routePoints.length - 1].x}, ${routePoints[routePoints.length - 1].y})`}>
              <circle r="22" fill="#f43f5e" opacity="0.18" />
              <circle r="11" fill="#e11d48" stroke="#fecdd3" strokeWidth="2.5" />
              <circle r="4" fill="#ffffff" />
              <rect x="-54" y="-38" width="112" height="22" rx="5" fill="#881337" stroke="#fb7185" />
              <text
                x="2"
                y="-24"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="9.5"
                fontWeight="700"
                fontFamily="monospace"
              >
                PATIENT TARGET
              </text>
            </g>

            {/* Animated Simulated Ambulance Marker */}
            <g transform={`translate(${ambX}, ${ambY})`}>
              <circle r="18" fill="#10b981" opacity="0.22" />
              <circle r="11" fill="#059669" stroke="#ecfdf5" strokeWidth="2.5" />
              <rect x="-48" y="-34" width="96" height="20" rx="5" fill="#064e3b" stroke="#34d399" />
              <text
                x="0"
                y="-21"
                textAnchor="middle"
                fill="#ecfdf5"
                fontSize="9"
                fontWeight="700"
                fontFamily="monospace"
              >
                {vehicleId}
              </text>
            </g>
          </svg>

          {/* Bottom-left Legend Overlay */}
          <div className="absolute bottom-2.5 left-3 px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-700 text-[10px] text-slate-300 flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              Unit Position
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" />
              Patient GPS
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-sky-400" />
              EMS Base
            </span>
          </div>
        </div>
      ) : (
        <div className="relative h-64 sm:h-72 bg-slate-900">
          <iframe
            title="Simulated EMS Dispatch Map View"
            src={embedSrc}
            className="w-full h-full border-0"
            loading="lazy"
          />
          <div className="absolute top-2 left-2 px-2.5 py-1 rounded-md bg-slate-950/90 border border-rose-500/40 text-[10px] font-bold text-rose-300">
            SIMULATION OVERLAY — SYNTHETIC EMERGENCY LOCATION
          </div>
        </div>
      )}

      {/* Telemetry Readout Footer */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-slate-800 border-t border-slate-800 text-xs">
        <div className="bg-slate-900/90 p-3">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            Patient Simulated GPS
          </span>
          <span className="font-mono font-bold text-white mt-0.5 block">
            {safeCoords.lat.toFixed(4)}° N, {safeCoords.lng.toFixed(4)}° E
          </span>
        </div>
        <div className="bg-slate-900/90 p-3">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            EMS Base Station
          </span>
          <span className="font-mono font-semibold text-sky-300 mt-0.5 block">
            {EMS_BASE_COORDS.lat.toFixed(4)}° N, {EMS_BASE_COORDS.lng.toFixed(4)}° E
          </span>
        </div>
        <div className="bg-slate-900/90 p-3">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            Distance Remaining
          </span>
          <span className="font-mono font-bold text-emerald-400 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{remainingKm} km (Sim)</span>
          </span>
        </div>
        <div className="bg-slate-900/90 p-3">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider block">
            Simulated ETA
          </span>
          <span className="font-mono font-bold text-amber-400 mt-0.5 flex items-center gap-1">
            <Ambulance className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>~{clampedEta} min</span>
          </span>
        </div>
      </div>
    </div>
  );
}
