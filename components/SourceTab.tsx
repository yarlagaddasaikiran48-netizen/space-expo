"use client";
import { useEffect, useState, useCallback } from "react";
import API from "../api/api";
import { AsteroidListData } from "../api/types";

type AccentKey = "blue" | "red" | "emerald" | "violet" | "amber";

const ACCENT_MAP: Record<AccentKey, { border: string; glow: string; text: string; iconText: string; bar: string; dot: string }> = {
  blue:    { border: "border-blue-500/25",    glow: "hover:shadow-[0_0_32px_rgba(59,130,246,0.18)]",    text: "text-blue-300",    iconText: "text-blue-400",    bar: "bg-blue-500",    dot: "bg-blue-400" },
  red:     { border: "border-red-500/25",     glow: "hover:shadow-[0_0_32px_rgba(239,68,68,0.18)]",     text: "text-red-300",     iconText: "text-red-400",     bar: "bg-red-500",     dot: "bg-red-400" },
  emerald: { border: "border-emerald-500/25", glow: "hover:shadow-[0_0_32px_rgba(16,185,129,0.18)]",    text: "text-emerald-300", iconText: "text-emerald-400", bar: "bg-emerald-500", dot: "bg-emerald-400" },
  violet:  { border: "border-violet-500/25",  glow: "hover:shadow-[0_0_32px_rgba(139,92,246,0.18)]",    text: "text-violet-300",  iconText: "text-violet-400",  bar: "bg-violet-500",  dot: "bg-violet-400" },
  amber:   { border: "border-amber-500/25",   glow: "hover:shadow-[0_0_32px_rgba(245,158,11,0.18)]",    text: "text-amber-300",   iconText: "text-amber-400",   bar: "bg-amber-500",   dot: "bg-amber-400" },
};

function StatTile({
  label, value, description, icon, accent, pulse = false,
}: {
  label: string;
  value: string | number;
  description: string;
  icon: string;
  accent: AccentKey;
  pulse?: boolean;
}) {
  const [tip, setTip] = useState(false);
  const s = ACCENT_MAP[accent];

  return (
    /* overflow-visible so the tooltip escapes the card bounds */
    <div className={`relative flex flex-col justify-between rounded-xl border ${s.border} ${s.glow} bg-gradient-to-br from-zinc-900/95 via-zinc-950/90 to-black backdrop-blur-sm px-4 pt-3 pb-4 transition-all duration-300 hover:scale-[1.02] cursor-default min-h-[100px]`}>
      {/* Decorative corner glow — clipped to card via rounded overflow on a child wrapper */}
      <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
        <div className={`absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-[0.1] ${s.bar}`} />
        <div className={`absolute top-0 left-0 right-0 h-[2px] ${s.bar} opacity-50`} />
      </div>

      {/* Header row */}
      <div className="relative flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {pulse && (
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-70 ${s.dot}`} />
              <span className={`relative inline-flex rounded-full h-2 w-2 ${s.dot}`} />
            </span>
          )}
          <span className={`text-lg leading-none ${s.iconText}`}>{icon}</span>
        </div>

        {/* Info button — tooltip rendered in a portal-like fixed layer via z-[9999] */}
        <div className="relative z-10">
          <button
            onMouseEnter={() => setTip(true)}
            onMouseLeave={() => setTip(false)}
            className={`w-5 h-5 rounded-full border text-[10px] font-bold flex items-center justify-center transition-all duration-150 select-none
              ${tip
                ? `bg-zinc-700 border-zinc-500 ${s.iconText}`
                : "bg-zinc-800/80 border-zinc-700/60 text-zinc-500 hover:bg-zinc-700/80 hover:border-zinc-500 hover:text-zinc-300"
              }`}
            aria-label="More info"
          >
            i
          </button>
          {tip && (
            <div
              className="absolute right-0 top-[calc(100%+8px)] z-[9999] w-64 rounded-xl border border-zinc-600/80 bg-zinc-800/95 backdrop-blur-md px-4 py-3 shadow-[0_8px_40px_rgba(0,0,0,0.7)] leading-relaxed"
              /* prevent tooltip from disappearing on mouse-over transition */
              onMouseEnter={() => setTip(true)}
              onMouseLeave={() => setTip(false)}
            >
              {/* Arrow */}
              <div className="absolute -top-[5px] right-[9px] w-2.5 h-2.5 rotate-45 bg-zinc-800/95 border-t border-l border-zinc-600/80 rounded-sm" />
              <p className={`font-extrabold mb-1.5 text-[10px] uppercase tracking-widest ${s.iconText}`}>{label}</p>
              <p className="text-[11.5px] text-zinc-300 leading-[1.6]">{description}</p>
            </div>
          )}
        </div>
      </div>

      {/* Value */}
      <div className="relative">
        <p className={`text-[1.7rem] font-mono font-black leading-none tracking-tight ${s.text}`}>{value}</p>
        <p className="mt-1.5 text-[8px] uppercase tracking-[0.18em] text-zinc-500 font-semibold">{label}</p>
      </div>
    </div>
  );
}

function AsteroidCard({
  asteroid,
  selected,
  onClick,
}: {
  asteroid: AsteroidListData;
  selected: boolean;
  onClick: () => void;
}) {
  const isHazardous = asteroid.is_potentially_hazardous_asteroid;
  const isSentry = asteroid.is_sentry_object;
  const approach = asteroid.close_approach_data?.[0];
  const diamMin = asteroid.estimated_diameter?.meters?.estimated_diameter_min ?? 0;
  const diamMax = asteroid.estimated_diameter?.meters?.estimated_diameter_max ?? 0;
  const avgDiam = Math.round((diamMin + diamMax) / 2);
  const velocity = approach?.relative_velocity?.kilometers_per_second
    ? parseFloat(String(approach.relative_velocity.kilometers_per_second)).toFixed(2)
    : "—";
  const missKm = approach?.miss_distance?.kilometers
    ? (parseFloat(String(approach.miss_distance.kilometers)) / 1_000_000).toFixed(2)
    : "—";
  const missLunar = approach?.miss_distance?.lunar
    ? parseFloat(String(approach.miss_distance.lunar)).toFixed(1)
    : "—";
  const approachDate = approach?.close_approach_date ?? "—";
  const magnitude = asteroid.absolute_magnitude_h?.toFixed(1) ?? "—";

  // Threat level: 0-100 for bar
  const threatScore = isHazardous ? Math.min(100, Math.round((avgDiam / 500) * 100)) : Math.min(40, Math.round((avgDiam / 200) * 20));

  const cardBg = selected
    ? isHazardous
      ? "bg-gradient-to-br from-red-950/60 via-zinc-950/80 to-black"
      : "bg-gradient-to-br from-blue-950/60 via-zinc-950/80 to-black"
    : isHazardous
    ? "bg-gradient-to-br from-zinc-900/90 via-zinc-950 to-black hover:from-red-950/30 hover:via-zinc-950/90"
    : "bg-gradient-to-br from-zinc-900/90 via-zinc-950 to-black hover:from-blue-950/30 hover:via-zinc-900/80";

  const borderClass = selected
    ? isHazardous
      ? "border-red-500/60 shadow-[0_0_28px_rgba(239,68,68,0.3)]"
      : "border-blue-500/65 shadow-[0_0_28px_rgba(59,130,246,0.28)]"
    : isHazardous
    ? "border-red-500/20 hover:border-red-500/55 hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]"
    : "border-zinc-700/40 hover:border-blue-500/50 hover:shadow-[0_0_20px_rgba(59,130,246,0.14)]";

  const accentBar = selected
    ? isHazardous
      ? "bg-gradient-to-b from-red-400 to-red-600 w-[4px]"
      : "bg-gradient-to-b from-blue-400 to-blue-600 w-[4px]"
    : isHazardous
    ? "bg-red-500/50 group-hover:bg-red-400 w-[3px]"
    : "bg-zinc-600/40 group-hover:bg-blue-500/80 w-[3px]";

  return (
    <button
      onClick={onClick}
      className={`relative text-left w-full rounded-2xl border ${borderClass} ${cardBg} backdrop-blur-sm overflow-hidden transition-all duration-200 group`}
    >
      {/* Left accent bar */}
      <div className={`absolute left-0 top-0 bottom-0 ${accentBar} transition-all duration-200`} />

      {/* Selected overlay glow */}
      {selected && (
        <div className={`absolute inset-0 pointer-events-none rounded-2xl ${
          isHazardous
            ? "bg-gradient-to-r from-red-500/10 via-red-500/3 to-transparent"
            : "bg-gradient-to-r from-blue-500/10 via-blue-500/3 to-transparent"
        }`} />
      )}

      <div className="pl-5 pr-4 pt-4 pb-3">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <p className={`font-bold text-sm leading-tight truncate transition-colors ${
              selected
                ? isHazardous ? "text-red-200" : "text-blue-200"
                : isHazardous
                ? "text-white group-hover:text-red-100"
                : "text-white group-hover:text-blue-100"
            }`}>
              {asteroid.name?.replace(/[()]/g, "").trim()}
            </p>
            <p className={`text-[10px] font-mono mt-0.5 transition-colors ${
              selected ? "text-zinc-500" : "text-zinc-600 group-hover:text-zinc-400"
            }`}>
              NEO · #{asteroid.neo_reference_id ?? asteroid.id}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            {isHazardous && (
              <span className="inline-flex items-center gap-1 rounded-md bg-red-500/10 border border-red-500/30 px-2 py-0.5 text-[9px] font-bold text-red-400 uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse inline-block" />
                PHA
              </span>
            )}
            {isSentry && (
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 text-[9px] font-bold text-amber-400 uppercase tracking-wider">
                ⚠ Sentry
              </span>
            )}
            {!isHazardous && (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                ✓ Safe
              </span>
            )}
          </div>
        </div>

        {/* Metrics grid */}
        <div className="grid grid-cols-4 gap-2 mb-3">
          <div className="bg-zinc-800/40 rounded-lg px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">Diameter</p>
            <p className="text-xs font-mono font-bold text-zinc-200">{avgDiam}<span className="text-[9px] text-zinc-500 ml-0.5">m</span></p>
          </div>
          <div className="bg-zinc-800/40 rounded-lg px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">Velocity</p>
            <p className="text-xs font-mono font-bold text-zinc-200">{velocity}<span className="text-[9px] text-zinc-500 ml-0.5">km/s</span></p>
          </div>
          <div className="bg-zinc-800/40 rounded-lg px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">Miss Dist.</p>
            <p className="text-xs font-mono font-bold text-zinc-200">{missLunar}<span className="text-[9px] text-zinc-500 ml-0.5">LD</span></p>
          </div>
          <div className="bg-zinc-800/40 rounded-lg px-2 py-1.5">
            <p className="text-[8px] uppercase tracking-wider text-zinc-600 mb-0.5">Magnitude</p>
            <p className="text-xs font-mono font-bold text-zinc-200">{magnitude}<span className="text-[9px] text-zinc-500 ml-0.5">H</span></p>
          </div>
        </div>

        {/* Bottom row: date + threat bar */}
        <div className="flex items-center gap-3">
          <p className="text-[10px] text-zinc-600 font-mono shrink-0">📅 {approachDate}</p>
          <div className="flex-1 flex items-center gap-2">
            <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${isHazardous ? "bg-gradient-to-r from-orange-500 to-red-500" : "bg-gradient-to-r from-blue-600 to-emerald-500"}`}
                style={{ width: `${threatScore}%` }}
              />
            </div>
            <span className={`text-[9px] font-bold uppercase ${isHazardous ? "text-red-400" : "text-emerald-500"}`}>
              {isHazardous ? "HIGH RISK" : "LOW RISK"}
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}

export default function SourceTab({ onAsteroidSelect }: { onAsteroidSelect?: (id: number) => void }) {
  const [getAsteroidsList, { data, isLoading }] = API.useGetAsteroidsListMutation();
  const [asteroids, setAsteroids] = useState<AsteroidListData[]>([]);
  const [selectedId, setSelectedId] = useState<number | undefined>();
  const today = new Date().toISOString().split("T")[0];
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  useEffect(() => {
    const normalizedFrom = fromDate <= toDate ? fromDate : toDate;
    const normalizedTo = fromDate <= toDate ? toDate : fromDate;
    getAsteroidsList({ startDate: normalizedFrom, endDate: normalizedTo });
  }, [fromDate, toDate]);

  useEffect(() => {
    if (data && data.near_earth_objects) {
      const allDates = Object.keys(data.near_earth_objects);
      const merged = allDates.flatMap((d) => data.near_earth_objects?.[d] ?? []);
      setAsteroids(merged);
    }
  }, [data]);

  const totalTracked = asteroids.length;
  const highRisk = asteroids.filter((a) => a.is_potentially_hazardous_asteroid).length;
  const closeApproaches = asteroids.filter((a) => {
    const ld = parseFloat(String(a.close_approach_data?.[0]?.miss_distance?.lunar ?? 9999));
    return ld < 10;
  }).length;
  const safePassages = totalTracked - highRisk;

  return (
    <div className="absolute inset-0 flex flex-col gap-4 p-4 lg:p-6 overflow-hidden bg-[radial-gradient(ellipse_at_top,_rgba(30,41,59,0.3),_transparent_50%)]">

      {/* ── Stat tiles — shrink-0 so they never compress ─────── */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 shrink-0">
        <StatTile
          label="Near-Earth Objects"
          value={totalTracked}
          description="Total asteroids detected by NASA NeoWS in the selected date window. Includes all sizes, velocities, and threat classifications."
          icon="◉"
          accent="blue"
        />
        <StatTile
          label="Hazardous (PHA)"
          value={highRisk}
          description="Potentially Hazardous Asteroids — objects ≥140 m diameter that come within 0.05 AU of Earth's orbit. Formally tracked as impact risks by NASA CNEOS."
          icon="⚠"
          accent="red"
        />
        <StatTile
          label="Close Approaches"
          value={closeApproaches}
          description="Asteroids passing within 10 Lunar Distances (≈3.84M km) of Earth this period. Proximity elevates radar tracking and monitoring priority."
          icon="◎"
          accent="amber"
        />
        <StatTile
          label="Safe Passages"
          value={safePassages}
          description="Non-hazardous near-Earth objects confirmed to safely pass without impact risk. Continuously monitored for orbital perturbations and drift."
          icon="✓"
          accent="emerald"
        />
        <StatTile
          label="NASA NeoWS Feed"
          value="LIVE"
          description="Real-time data stream from NASA Near Earth Object Web Service (NeoWS). Queries the CNEOS database on demand for the selected date range."
          icon="⬡"
          accent="violet"
          pulse
        />
      </div>

      {/* ── Date filter bar — shrink-0 ───────────────────────── */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-zinc-800/70 bg-zinc-900/40 backdrop-blur-sm px-4 py-2.5 shrink-0">
        <div className="flex items-center gap-2 text-zinc-500">
          <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="text-[10px] font-bold uppercase tracking-widest">Date Range</span>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="date"
            value={fromDate}
            onChange={e => setFromDate(e.target.value)}
            className="bg-zinc-800/80 text-white text-sm rounded-xl px-3 py-2 border border-zinc-700/60 focus:border-blue-500/70 focus:bg-zinc-800 outline-none transition-colors w-[150px]"
          />
          <span className="text-zinc-600 text-xs font-bold px-1">→</span>
          <input
            type="date"
            value={toDate}
            onChange={e => setToDate(e.target.value)}
            className="bg-zinc-800/80 text-white text-sm rounded-xl px-3 py-2 border border-zinc-700/60 focus:border-blue-500/70 focus:bg-zinc-800 outline-none transition-colors w-[150px]"
          />
        </div>
        <div className="ml-auto flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
          </span>
          <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider">Live Feed</span>
        </div>
      </div>

      {/* ── Asteroid list ───────────────────────────────────────── */}
      <div className="flex-1 min-h-0 flex flex-col rounded-2xl border border-zinc-800/60 bg-zinc-900/20 overflow-hidden">
        {/* List header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-zinc-800/60 bg-zinc-900/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <p className="text-xs font-bold text-zinc-300 uppercase tracking-widest">
              Near-Earth Objects
            </p>
            <span className="text-zinc-700 text-xs">·</span>
            <p className="text-xs text-zinc-500 font-mono">
              <span className="text-blue-400">{fromDate}</span>
              {fromDate !== toDate && (
                <> <span className="text-zinc-600">→</span> <span className="text-blue-400">{toDate}</span></>
              )}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            {isLoading && (
              <span className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-ping" />
                Scanning...
              </span>
            )}
            {!isLoading && (
              <span className="rounded-lg bg-zinc-800/70 border border-zinc-700/50 px-2.5 py-1 text-[10px] font-mono font-bold text-zinc-400">
                {asteroids.length} objects
              </span>
            )}
          </div>
        </div>

        {/* Scrollable list body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {isLoading ? (
            <div className="flex flex-col gap-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-[118px] rounded-2xl bg-zinc-800/30 border border-zinc-800/40 animate-pulse" />
              ))}
            </div>
          ) : asteroids.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-zinc-600 gap-3">
              <span className="text-4xl opacity-50">◎</span>
              <p className="text-sm font-medium">No objects found for this date range.</p>
              <p className="text-xs text-zinc-700">Try a wider date window or check your API key.</p>
            </div>
          ) : (
            asteroids.map((asteroid) => (
              <AsteroidCard
                key={asteroid.id}
                asteroid={asteroid}
                selected={selectedId === asteroid.id}
                onClick={() => {
                  setSelectedId(asteroid.id);
                  onAsteroidSelect?.(asteroid.id!);
                }}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}
