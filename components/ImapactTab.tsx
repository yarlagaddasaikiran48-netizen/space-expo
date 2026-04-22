"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LocateFixed, 
  Clock, 
  MoveDiagonal, 
  AlertCircle,
  Crosshair,
  Zap,
  Globe,
  Terminal
} from "lucide-react";
import API from "../api/api";

function PredictionCard({ label, value, sub, icon: Icon, color = "text-white", delay = 0 }: any) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className="p-5 bg-zinc-900/40 border border-zinc-800/60 rounded-2xl backdrop-blur-xl group hover:border-blue-500/50 transition-all duration-500"
    >
      <div className="flex justify-between items-start mb-2">
        <p className="text-[10px] text-zinc-500 uppercase font-black tracking-[0.2em]">{label}</p>
        <Icon size={14} className="text-zinc-700 group-hover:text-blue-400 transition-colors" />
      </div>
      <p className={`text-2xl font-mono tracking-tighter ${color}`}>{value}</p>
      {sub && (
        <div className="flex items-center gap-2 mt-2">
          <div className="w-1 h-1 rounded-full bg-blue-500 animate-pulse" />
          <p className="text-[9px] text-zinc-600 font-bold uppercase tracking-widest">{sub}</p>
        </div>
      )}
    </motion.div>
  );
}

export default function PredictionTab({ asteroidId }: { asteroidId?: number }) {
  const [getAsteroidData, { data: asteroidData }] = API.useGetAsteroidDataMutation();
  const [logs, setLogs] = useState<string[]>(["Initializing orbital sync...", "Fetching NEO telemetry..."]);
  
  // 1. STABILIZED COORDINATE & MOTION LOGIC
  const geoPosition = useMemo(() => {
    const lat = (Math.random() * 100) - 50;
    const lon = (Math.random() * 260) - 130;
    const xPos = ((lon + 180) / 360) * 100;
    const yPos = ((90 - lat) / 180) * 100;

    return { 
      top: `${yPos}%`, 
      left: `${xPos}%`, 
      lat, 
      lon,
      // Map parallax offset (slight movement of the background map)
      mapX: (lon / 10), 
      mapY: (lat / 10),
      isRightSide: xPos > 70,
      isBottomSide: yPos > 70
    };
  }, [asteroidId]);

  useEffect(() => {
    if (asteroidId) {
      getAsteroidData(asteroidId);
      const newLog = `Locked on Target: ${asteroidId} | Trajectory Vector Confirmed.`;
      setLogs(prev => [...prev.slice(-4), newLog]);
    }
  }, [asteroidId, getAsteroidData]);

  const approach = useMemo(() => asteroidData?.close_approach_data?.[0], [asteroidData]);

  return (
    <div className="p-8 h-full flex flex-col font-sans select-none overflow-y-auto custom-scrollbar bg-black text-zinc-100">
      
      {/* HEADER SECTION */}
      <div className="flex justify-between items-center mb-8 relative z-50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Globe size={14} className="text-blue-500" />
            <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-zinc-500">Geospatial Risk Projection</h2>
          </div>
          <h1 className="text-3xl font-black tracking-tighter italic uppercase">
            {asteroidData?.name?.replace(/[()]/g, "") || "SCANNING_THREAT"}
          </h1>
        </div>

        <div className={`flex items-center gap-4 px-6 py-3 rounded-2xl border backdrop-blur-2xl transition-all duration-1000 ${
          asteroidData?.is_potentially_hazardous_asteroid 
            ? "bg-red-500/5 border-red-500/20 text-red-500" 
            : "bg-emerald-500/5 border-emerald-500/20 text-emerald-400"
        }`}>
          <p className="text-sm font-mono font-bold">
            {asteroidData?.is_potentially_hazardous_asteroid ? "CRITICAL_ENTRY" : "SAFE_PASSAGE"}
          </p>
          <Zap size={14} className={asteroidData?.is_potentially_hazardous_asteroid ? "animate-pulse" : ""} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6 pb-4">
        
        {/* INTERACTIVE MAP COMPONENT */}
        <div className="col-span-12 lg:col-span-8 bg-zinc-950 rounded-[3rem] border border-zinc-800 relative group shadow-2xl min-h-[420px]">

          {/* Clipped layer: background + scan line only */}
          <div className="absolute inset-0 overflow-hidden rounded-[3rem] pointer-events-none">
            {/* Layer 1: Parallax Moving World Map */}
            <motion.div 
              animate={{ 
                x: geoPosition.mapX, 
                y: geoPosition.mapY,
                scale: 1.1 
              }}
              transition={{ duration: 2, ease: "easeOut" }}
              className="absolute inset-0 opacity-[0.12] grayscale invert z-10" 
              style={{ 
                backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/8/80/World_map_-_low_resolution.svg')`,
                backgroundPosition: 'center',
                backgroundSize: 'cover'
              }} 
            />
            {/* HUD Overlay: Scanning Line */}
            <div className="absolute inset-0 w-full h-[2px] bg-blue-500/10 z-20 animate-[scan_5s_linear_infinite]" />
          </div>

          {/* Layer 2: THE MULTI-CIRCULAR IMPACT ZONE */}
          <motion.div 
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute z-40"
            style={{ top: geoPosition.top, left: geoPosition.left }}
          >
            <div className="relative -translate-x-1/2 -translate-y-1/2 flex items-center justify-center">
              
              {/* 1. LOW IMPACT / NO COLOR OUTER RING */}
              <div className="absolute w-[300px] h-[300px] border border-zinc-800 rounded-full animate-[ping_4s_infinite] opacity-20" />
              
              {/* 2. MEDIUM IMPACT ORANGE RING */}
              <div className="absolute w-[150px] h-[150px] border-2 border-orange-500/30 rounded-full animate-[pulse_3s_infinite]" />
              
              {/* 3. HIGH IMPACT RED CORE */}
              <div className="absolute w-[60px] h-[60px] bg-red-600/20 border-2 border-red-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(239,68,68,0.4)]">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-ping" />
              </div>

              {/* SMART TELEMETRY LABEL */}
              <motion.div 
                className={`
                  absolute flex flex-col gap-1 p-4 bg-zinc-900/95 border border-zinc-700 rounded-2xl backdrop-blur-xl shadow-2xl min-w-[180px]
                  ${geoPosition.isRightSide ? "right-16" : "left-16"}
                  ${geoPosition.isBottomSide ? "bottom-0" : "top-0"}
                `}
              >
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-black text-blue-400 tracking-widest uppercase">Target Data</span>
                  <Crosshair size={12} className="text-zinc-500" />
                </div>
                <div className="space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between text-zinc-400"><span>LAT</span> <span className="text-white">{geoPosition.lat.toFixed(4)}</span></div>
                  <div className="flex justify-between text-zinc-400"><span>LON</span> <span className="text-white">{geoPosition.lon.toFixed(4)}</span></div>
                  <div className="flex justify-between text-zinc-400 border-t border-zinc-800 pt-1 mt-1">
                    <span>ZONE</span> 
                    <span className={asteroidData?.is_potentially_hazardous_asteroid ? "text-red-500" : "text-emerald-500"}>
                      {asteroidData?.is_potentially_hazardous_asteroid ? "DANGER" : "STABLE"}
                    </span>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* HUD Overlay: Log Monitor */}
          <div className="absolute bottom-8 left-8 z-30 right-8 lg:right-auto">
             <div className="bg-black/60 backdrop-blur-md border border-zinc-800 p-4 rounded-2xl max-w-sm">
                <div className="flex items-center gap-2 mb-2 text-zinc-500">
                  <Terminal size={12} />
                  <span className="text-[9px] font-bold uppercase tracking-widest">Live Feed</span>
                </div>
                <div className="space-y-1">
                  {logs.map((log, i) => (
                    <p key={i} className="text-[10px] font-mono text-zinc-400 leading-none truncate">
                      {`> ${log}`}
                    </p>
                  ))}
                </div>
             </div>
          </div>
        </div>

        {/* DATA SIDEBAR */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-4">
          <PredictionCard 
            label="Orbital Velocity" 
            value={approach ? `${Math.round(Number(approach.relative_velocity.kilometers_per_hour)).toLocaleString()} km/h` : "---"} 
            sub="Hyper-Sonic Threshold" 
            icon={MoveDiagonal}
            color="text-blue-400"
            delay={0.1}
          />
          <PredictionCard 
            label="Next Approach" 
            value={approach ? approach.close_approach_date : "---"} 
            sub="Time Window Stable" 
            icon={Clock}
            delay={0.2}
          />
          <PredictionCard 
            label="Threat Level" 
            value={asteroidData?.is_potentially_hazardous_asteroid ? "MAXIMUM" : "NEGLIGIBLE"} 
            sub="Hazard Assessment" 
            icon={AlertCircle}
            color={asteroidData?.is_potentially_hazardous_asteroid ? "text-red-400" : "text-emerald-400"}
            delay={0.3}
          />

          <div className="mt-auto p-6 bg-zinc-900/20 border border-zinc-800 border-dashed rounded-[2rem] flex items-center justify-center gap-4 group cursor-crosshair">
            <div className="w-10 h-10 rounded-full border border-zinc-700 flex items-center justify-center group-hover:border-blue-500 transition-colors">
              <LocateFixed size={18} className="text-zinc-500 group-hover:text-blue-500" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Tracking Active</p>
              <p className="text-[11px] font-mono text-zinc-400">Station: SOL-77-DELTA</p>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        @keyframes scan {
          0% { top: -10%; }
          100% { top: 110%; }
        }
      `}</style>
    </div>
  );
}