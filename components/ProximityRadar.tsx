"use client";

import { useEffect, useState } from "react";

const EMOJI: Record<string, string> = { Dog: "🐶", Cat: "🐱", Rabbit: "🐰", Bird: "🐦", Other: "🐾" };

/**
 * A friendly, SIMULATED proximity view. A real passive microchip cannot
 * broadcast a live location — this illustrates what a battery-powered companion
 * tag paired to the chip could show. The distance drifts gently for effect.
 */
export function ProximityRadar({ petName, species }: { petName: string; species: string }) {
  const [distance, setDistance] = useState(6.5); // feet
  const [angle, setAngle] = useState(35); // degrees around the radar

  useEffect(() => {
    const id = setInterval(() => {
      setDistance((d) => {
        const next = d + (Math.random() - 0.5) * 1.6;
        return Math.min(9.5, Math.max(1.2, next));
      });
      setAngle((a) => (a + 18 + Math.random() * 24) % 360);
    }, 1800);
    return () => clearInterval(id);
  }, []);

  // Map 0–10 ft onto the radar radius (0–46% from center).
  const r = Math.min(46, (distance / 10) * 46);
  const rad = (angle * Math.PI) / 180;
  const x = 50 + r * Math.cos(rad);
  const y = 50 + r * Math.sin(rad);
  const inRange = distance <= 10;

  return (
    <div className="card">
      <div className="relative mx-auto aspect-square w-full max-w-sm">
        {/* radar rings */}
        <div className="absolute inset-0 rounded-full bg-paw-50 ring-1 ring-paw-100" />
        {[75, 50, 25].map((pct) => (
          <div
            key={pct}
            className="absolute rounded-full ring-1 ring-paw-100"
            style={{ inset: `${(100 - pct) / 2}%` }}
          />
        ))}
        {/* pulsing sweep from center */}
        <div className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2">
          <span className="absolute inline-flex h-2 w-2 animate-ping2 rounded-full bg-paw-500/40" />
        </div>
        {/* you (center) */}
        <div className="absolute left-1/2 top-1/2 grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-lg shadow ring-1 ring-slate-200">
          🧍
        </div>
        {/* pet blip */}
        <div
          className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-brand-500 text-2xl text-white shadow-soft transition-all duration-1000 ease-in-out"
          style={{ left: `${x}%`, top: `${y}%` }}
        >
          {EMOJI[species] || "🐾"}
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-500">Estimated distance to {petName}</p>
        <p className="text-4xl font-extrabold text-slate-900">
          {distance.toFixed(1)} <span className="text-lg font-semibold text-slate-500">ft</span>
        </p>
        <p
          className={`mt-2 inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${
            inRange ? "bg-paw-100 text-paw-700" : "bg-amber-100 text-amber-700"
          }`}
        >
          <span className={`h-2 w-2 rounded-full ${inRange ? "bg-paw-500" : "bg-amber-500"}`} />
          {inRange ? "Within range — getting warmer!" : "Just out of range"}
        </p>
      </div>
    </div>
  );
}
