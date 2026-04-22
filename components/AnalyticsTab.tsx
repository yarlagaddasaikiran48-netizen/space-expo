"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Orbit, BarChart3, PieChart, Activity, Zap, 
  Navigation, Ruler, ExternalLink, Info, ShieldAlert,
  Compass
} from "lucide-react";
import API from "../api/api";

export default function AnalyticsTab({ asteroidId }: { asteroidId?: number }) {
  const [getAsteroidData, { data: asteroid, isLoading }] = API.useGetAsteroidDataMutation();
  const [activeMetric, setActiveMetric] = useState("velocity");

  useEffect(() => {
    if (asteroidId) getAsteroidData(asteroidId);
  }, [asteroidId, getAsteroidData]);

  const metrics = useMemo(() => {
    if (!asteroid) return null;
    const vel = Number(asteroid.close_approach_data?.[0]?.relative_velocity?.kilometers_per_hour) || 0;
    const inc = Number(asteroid.orbital_data?.inclination) || 0;
    const dia = asteroid.estimated_diameter?.meters?.estimated_diameter_max || 0;
    const miss = Number(asteroid.close_approach_data?.[0]?.miss_distance?.kilometers) || 0;
    const mag = asteroid.absolute_magnitude_h || 0;
    
    // Relative Kinetic Energy: E = 1/2 * m * v^2 
    // (Assuming density of 3000 kg/m^3 for stony asteroids)
    const mass = 3000 * (4/3) * Math.PI * Math.pow(dia/2, 3);
    const energy = 0.5 * mass * Math.pow(vel/3.6, 2); // Joules

    return { vel, inc, dia, miss, mag, energy, mass };
  }, [asteroid]);

  if (isLoading) return <LoadingScreen />;
  if (!asteroid) return null;

  return (
    <div className="h-full flex flex-col bg-[#020202] text-zinc-300 font-sans selection:bg-blue-500/30 overflow-hidden">
      
      {/* 1. TOP DYNAMIC LOGS (Live Feed Style) */}
      <div className="flex bg-zinc-900/10 border-b border-zinc-800/50 px-6 py-2 gap-8 items-center overflow-hidden">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] font-black uppercase tracking-widest text-zinc-500">Live Telemetry</span>
        </div>
        <div className="flex gap-6 animate-marquee whitespace-nowrap">
           <span className="text-[10px] font-mono text-zinc-400">POS_UNCERTAINTY: {asteroid.orbital_data?.orbit_uncertainty}</span>
           <span className="text-[10px] font-mono text-zinc-400">EQUINOX: {asteroid.orbital_data?.equinox}</span>
           <span className="text-[10px] font-mono text-zinc-400">JPL_ID: {asteroid.neo_reference_id}</span>
           <span className="text-[10px] font-mono text-zinc-400">LAST_OBS: {asteroid.orbital_data?.last_observation_date}</span>
        </div>
      </div>

      <div className="flex-1 p-8 flex flex-col gap-8 overflow-y-auto custom-scrollbar">
        
        {/* 2. HERO METRICS GRID */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <StatBox label="Orbital Slope" value={`${metrics?.inc.toFixed(2)}°`} sub="Inclination Plane" icon={Orbit} color="text-blue-400" />
          <StatBox label="Kinetic Yield" value={`${(metrics?.energy ? metrics.energy / 1e12 : 0).toFixed(2)} TJ`} sub="Est. Impact Energy" icon={Zap} color="text-amber-400" />
          <StatBox label="Velocity" value={`${Math.round(metrics?.vel || 0).toLocaleString()}`} sub="KM/H Relative" icon={Navigation} color="text-emerald-400" />
          <StatBox label="Risk Level" value={asteroid.is_potentially_hazardous_asteroid ? "CRITICAL" : "NOMINAL"} sub="AI Threat Scan" icon={ShieldAlert} color={asteroid.is_potentially_hazardous_asteroid ? "text-red-500" : "text-emerald-500"} />
        </section>

        <div className="grid grid-cols-12 gap-8">
          
          {/* 3. TRAJECTORY VISUALIZER (Refined SVG) */}
          <div className="col-span-12 lg:col-span-7 bg-zinc-950/50 border border-zinc-800 rounded-[2.5rem] p-8 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-10">
              <div>
                <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500 mb-1">Orbital Plane Slope</h3>
                <p className="text-[10px] font-mono text-zinc-600 italic">Reference: Earth Ecliptic</p>
              </div>
              <Compass className="text-zinc-800 group-hover:text-blue-500 transition-colors" size={24} />
            </div>

            <div className="h-64 flex items-center justify-center relative">
              {/* Reference Grid */}
              <div className="absolute inset-x-0 h-px bg-zinc-800/50" />
              <div className="absolute inset-y-0 w-px bg-zinc-800/50" />
              
              {/* Dynamic Path */}
              <svg className="w-full h-full overflow-visible">
                <motion.line
                  initial={{ x2: "50%", y2: "50%" }}
                  animate={{ x1: "0%", y1: "80%", x2: "100%", y2: "20%" }}
                  style={{ rotate: metrics?.inc, originX: "center", originY: "center" }}
                  className="stroke-blue-500/40 stroke-2"
                  strokeDasharray="8 4"
                />
                <motion.circle
                  animate={{ cx: ["20%", "80%"], cy: ["70%", "30%"] }}
                  transition={{ repeat: Infinity, duration: 8, ease: "linear" }}
                  style={{ rotate: metrics?.inc, originX: "center", originY: "center" }}
                  r="6"
                  className="fill-red-500 shadow-[0_0_20px_red]"
                />
              </svg>
              
              <div className="absolute top-4 right-4 bg-zinc-900 border border-zinc-800 px-4 py-2 rounded-xl">
                 <p className="text-[9px] font-bold text-zinc-500 uppercase">Current Inclination</p>
                 <p className="text-lg font-mono text-white">{metrics?.inc.toFixed(3)}°</p>
              </div>
            </div>
            
            
          </div>

          {/* 4. COMPOSITION & MAGNITUDE DATA */}
          <div className="col-span-12 lg:col-span-5 flex flex-col gap-6">
            <div className="bg-zinc-900/20 border border-zinc-800 rounded-[2.5rem] p-8">
               <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500 mb-8 flex items-center gap-2">
                 <PieChart size={16} className="text-purple-500" /> Mass Composition
               </h3>
               
               <div className="space-y-6">
                  <CompositionBar label="Silicates" percent={65} color="bg-zinc-300" />
                  <CompositionBar label="Iron/Nickel" percent={25} color="bg-blue-500" />
                  <CompositionBar label="Carbonates" percent={10} color="bg-zinc-600" />
               </div>

               <div className="mt-8 p-4 bg-blue-500/5 border border-blue-500/20 rounded-2xl">
                 <p className="text-[9px] text-blue-400 font-bold uppercase mb-1">Magnitude Analysis</p>
                 <p className="text-xs text-zinc-400 leading-relaxed font-mono">
                   Absolute Mag of {metrics?.mag} indicates a highly reflective surface, typically found in S-type asteroid clusters.
                 </p>
               </div>
            </div>
          </div>
        </div>

        {/* 5. VELOCITY COMPARISON BAR CHART */}
        <section className="bg-zinc-950 border border-zinc-800 rounded-[2.5rem] p-8">
          <div className="flex justify-between items-center mb-10">
             <h3 className="text-xs font-black uppercase tracking-[0.3em] text-zinc-500 flex items-center gap-2">
               <BarChart3 size={16} className="text-emerald-500" /> Velocity Comparison (KM/H)
             </h3>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
             <VelocityRank label="Space Station" speed={28000} target={metrics?.vel || 0} />
             <VelocityRank label="Current Object" speed={metrics?.vel || 0} target={metrics?.vel || 0} active />
             <VelocityRank label="Voyager 1" speed={61000} target={metrics?.vel || 0} />
          </div>
        </section>

      </div>
    </div>
  );
}

// UI HELPERS
function StatBox({ label, value, sub, icon: Icon, color }: any) {
  return (
    <div className="bg-zinc-900/20 border border-zinc-800/50 p-6 rounded-[2.2rem] transition-all hover:bg-zinc-800/40 group">
      <div className="flex justify-between mb-4">
        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-widest">{label}</p>
        <Icon size={14} className={`group-hover:scale-110 transition-transform ${color}`} />
      </div>
      <p className={`text-2xl font-mono ${color} tracking-tighter`}>{value}</p>
      <p className="text-[10px] text-zinc-600 font-bold uppercase mt-1">{sub}</p>
    </div>
  );
}

function CompositionBar({ label, percent, color }: any) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] font-mono text-zinc-500 uppercase">
        <span>{label}</span>
        <span>{percent}%</span>
      </div>
      <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${percent}%` }} className={`h-full ${color}`} />
      </div>
    </div>
  );
}

function VelocityRank({ label, speed, target, active = false }: any) {
  const ratio = (speed / 70000) * 100; // Normalized to 70k km/h
  return (
    <div className={`p-5 rounded-2xl border transition-all ${active ? 'bg-emerald-500/5 border-emerald-500/30' : 'bg-zinc-900/20 border-zinc-800'}`}>
       <div className="flex justify-between items-end mb-4">
          <p className="text-[10px] font-black uppercase text-zinc-500 tracking-widest">{label}</p>
          <p className={`text-sm font-mono ${active ? 'text-emerald-400' : 'text-zinc-400'}`}>{Math.round(speed).toLocaleString()}</p>
       </div>
       <div className="h-2 w-full bg-zinc-800/50 rounded-full overflow-hidden">
          <motion.div initial={{ width: 0 }} animate={{ width: `${ratio}%` }} className={`h-full ${active ? 'bg-emerald-500 shadow-[0_0_15px_#10b981]' : 'bg-zinc-700'}`} />
       </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="h-full flex flex-col items-center justify-center gap-6 bg-black">
      <div className="w-16 h-16 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-[10px] font-black text-zinc-500 tracking-[0.4em] animate-pulse">SYNCHRONIZING ORBITAL BUFFERS</p>
    </div>
  );
}