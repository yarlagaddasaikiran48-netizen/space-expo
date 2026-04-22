"use client"

import { useEffect, useState, useMemo, useRef } from "react"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  Activity,
  Target,
  Layers,
  Database,
  Lock,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Download,
  Cpu,
  Radio,
  Zap,
} from "lucide-react"

import AnalyticsTab from "../components/AnalyticsTab"
import VisualizerTab from "../components/VisualizerTab"
import PredictionTab from "../components/ImapactTab"
import SourceTab from "../components/SourceTab"
import API from "../api/api"

const AI_MESSAGES = [
  "Scanning orbital paths...",
  "Cross-referencing CNEOS catalog...",
  "Running threat classification...",
  "Updating trajectory models...",
  "Analyzing close-approach data...",
  "Monitoring sentry watchlist...",
]

export default function SpaceExpo() {
  const router = useRouter();
    // Logout handler
    const handleLogout = () => {
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
        router.push("/login");
      }
    };
  const [activeTab, setActiveTab] = useState("source")
  const [asteroidId, setAsteroidId] = useState<number | undefined>()
  const [refreshKey, setRefreshKey] = useState(0)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [aiMsgIdx, setAiMsgIdx] = useState(0)
  const [lastUpdated, setLastUpdated] = useState<string>("")
  const [getAsteroidData, { data: selectedAsteroid, isLoading: asteroidLoading }] = API.useGetAsteroidDataMutation()

  const tabs = useMemo(() => [
    { id: "source",    label: "Source",    icon: <Database size={13} />, locked: false },
    { id: "analytics", label: "Analytics", icon: <Activity size={13} />, locked: !asteroidId },
    { id: "visualizer",label: "Visualize", icon: <Layers size={13} />,  locked: !asteroidId },
    
    { id: "impact",    label: "Impact",    icon: <Target size={13} />,   locked: !asteroidId },
  ], [asteroidId])

  const handleAsteroidSelect = (id: number) => {
    setAsteroidId(id)
    setActiveTab("analytics")
  }

  const handleRefresh = () => {
    setIsRefreshing(true)
    setRefreshKey(k => k + 1)
    setLastUpdated(new Date().toLocaleTimeString())
    setTimeout(() => setIsRefreshing(false), 1200)
  }

  const handleGenerateReport = () => {
    if (!selectedAsteroid) return
    const report = {
      generated: new Date().toISOString(),
      asteroid: {
        name: selectedAsteroid.name,
        id: selectedAsteroid.id,
        nasa_jpl_url: selectedAsteroid.nasa_jpl_url,
        absolute_magnitude_h: selectedAsteroid.absolute_magnitude_h,
        is_potentially_hazardous: selectedAsteroid.is_potentially_hazardous_asteroid,
        is_sentry_object: selectedAsteroid.is_sentry_object,
        estimated_diameter_meters: selectedAsteroid.estimated_diameter?.meters,
        close_approach: selectedAsteroid.close_approach_data?.[0],
      },
    }
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `neo-report-${selectedAsteroid.id ?? "unknown"}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  useEffect(() => {
    if (asteroidId) void getAsteroidData(asteroidId)
  }, [asteroidId, getAsteroidData])

  useEffect(() => {
    setLastUpdated(new Date().toLocaleTimeString())
    const interval = setInterval(() => {
      setAiMsgIdx(i => (i + 1) % AI_MESSAGES.length)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  return (
    <main className="h-screen bg-[#050505] text-zinc-100 flex flex-col overflow-hidden font-sans selection:bg-blue-500/30">
      {/* Ambient glows */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[5%] w-[35%] h-[35%] bg-blue-900/10 blur-[140px] rounded-full" />
        <div className="absolute top-[30%] -right-[5%] w-[25%] h-[25%] bg-violet-900/10 blur-[120px] rounded-full" />
      </div>

      <div className="relative z-10 flex flex-col h-full max-w-[1700px] mx-auto w-full px-4 md:px-6 py-4 gap-4">

        {/* ── HEADER ───────────────────────────────────────────── */}
        <header className="flex items-center justify-between gap-4 border-b border-zinc-800/50 pb-4 shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <div className="flex items-center gap-2.5">
                <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)]" />
                <h1 className="text-2xl font-black tracking-tighter uppercase italic">
                  Space <span className="text-blue-500">Expo</span>
                </h1>
              </div>
              <p className="text-zinc-600 text-[9px] font-bold tracking-[0.35em] ml-[18px] mt-0.5">
                NEO · SURVEILLANCE · THREAT ASSESSMENT
              </p>
            </div>
          </div>
          

          {/* Centre: AI status marquee */}
          <div className="hidden md:flex items-center gap-2.5 rounded-xl bg-zinc-900/40 border border-zinc-800/60 px-4 py-2 min-w-0 max-w-[340px]">
            <Cpu size={13} className="text-violet-400 shrink-0 animate-pulse" />
            <AnimatePresence mode="wait">
              <motion.p
                key={aiMsgIdx}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.3 }}
                className="text-[10px] font-mono text-zinc-400 truncate"
              >
                AI · {AI_MESSAGES[aiMsgIdx]}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Right: status strip + refresh */}
          <div className="flex items-center gap-3 shrink-0">
            {/* System statuses */}
            <div className="hidden sm:flex items-center gap-4 px-4 py-2 bg-zinc-900/40 border border-zinc-800/60 rounded-xl">
              <div className="flex items-center gap-1.5">
                <Radio size={11} className="text-emerald-400" />
                <span className="text-[9px] font-mono font-bold text-emerald-400 uppercase tracking-wider">LIVE</span>
              </div>
              <div className="w-px h-4 bg-zinc-800" />
              <div className="flex items-center gap-1.5">
                <Zap size={11} className="text-blue-400" />
                <span className="text-[9px] font-mono text-blue-400">2.44 GHz</span>
              </div>
              {lastUpdated && (
                <>
                  <div className="w-px h-4 bg-zinc-800" />
                  <span className="text-[9px] font-mono text-zinc-600">{lastUpdated}</span>
                </>
              )}
            </div>

            {/* Refresh button */}
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900/60 border border-zinc-700/60 hover:border-blue-500/50 hover:bg-zinc-800/60 transition-all text-zinc-400 hover:text-white disabled:opacity-50"
            >
              <RefreshCw size={13} className={isRefreshing ? "animate-spin text-blue-400" : ""} />
              <span className="text-[10px] font-bold uppercase tracking-wider hidden sm:inline">
                {isRefreshing ? "Syncing" : "Refresh"}
              </span>
            </button>
            {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="ml-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded shadow-lg text-xs font-bold"
          >
            Logout
          </button>
          </div>
        </header>

        {/* ── BODY ─────────────────────────────────────────────── */}
        <div className="flex-1 min-h-0 grid grid-cols-12 gap-4">

          {/* Main content */}
          <div className="col-span-12 lg:col-span-9 flex flex-col gap-3 min-h-0">

            {/* Tab nav */}
            <nav className="flex gap-1.5 p-1 bg-zinc-900/50 border border-zinc-800/50 rounded-xl w-fit backdrop-blur-md shrink-0">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  disabled={tab.locked}
                  onClick={() => !tab.locked && setActiveTab(tab.id)}
                  className={`
                    relative px-4 py-2 rounded-lg text-[11px] font-bold transition-all duration-300 flex items-center gap-2 overflow-hidden
                    ${activeTab === tab.id ? "text-black" : "text-zinc-500 hover:text-zinc-200"}
                    ${tab.locked ? "opacity-35 cursor-not-allowed" : "cursor-pointer"}
                  `}
                >
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="active-pill"
                      className="absolute inset-0 bg-white rounded-lg"
                      transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                    />
                  )}
                  <span className="relative z-10">{tab.icon}</span>
                  <span className="relative z-10 uppercase tracking-wider">{tab.label}</span>
                  {tab.locked && <Lock size={10} className="relative z-10 opacity-50" />}
                </button>
              ))}
            </nav>

            {/* Tab viewport — flex-1 min-h-0 to stay inside the grid row */}
            <div className="flex-1 min-h-0 bg-zinc-950 border border-zinc-800/70 rounded-2xl overflow-hidden relative shadow-[0_20px_60px_rgba(0,0,0,0.6)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab + (asteroidId ?? "none") + refreshKey}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="absolute inset-0 overflow-auto"
                >
                  {activeTab === "source" && <SourceTab key={refreshKey} onAsteroidSelect={handleAsteroidSelect} />}

                  {asteroidId ? (
                    <>
                      {activeTab === "analytics"  && <AnalyticsTab asteroidId={asteroidId} />}
                      {activeTab === "visualizer" && (
  <VisualizerTab 
    asteroidName={selectedAsteroid?.name} 
    orbitalData={selectedAsteroid?.orbital_data} 
  />
)}
                      {activeTab === "impact"     && <PredictionTab asteroidId={asteroidId} />}
                    </>
                  ) : (
                    activeTab !== "source" && (
                      <div className="h-full flex flex-col items-center justify-center gap-4">
                        <div className="p-5 bg-zinc-900/50 rounded-2xl border border-zinc-800">
                          <Target className="text-zinc-700 animate-pulse" size={28} />
                        </div>
                        <p className="text-zinc-500 text-sm font-medium tracking-wide">
                          Select a target in <span className="text-blue-400 font-bold">Source</span> to unlock.
                        </p>
                      </div>
                    )
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* ── SIDEBAR ─────────────────────────────────────────── */}
          <aside className="hidden lg:flex lg:col-span-3 flex-col gap-3 min-h-0">

            {/* Telemetry card */}
            <div className="flex-1 min-h-0 flex flex-col p-5 bg-zinc-900/20 border border-zinc-800/70 rounded-2xl backdrop-blur-md overflow-hidden">
              <div className="flex items-center justify-between mb-4 shrink-0">
                <h3 className="text-[9px] text-zinc-500 font-black uppercase tracking-[0.3em] flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  Telemetry
                </h3>
                {asteroidId && (
                  <span className="text-[9px] font-mono text-zinc-600">#{asteroidId}</span>
                )}
              </div>

              {!asteroidId ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
                  <div className="w-10 h-10 border border-dashed border-zinc-800 rounded-xl flex items-center justify-center">
                    <Database size={16} className="text-zinc-700" />
                  </div>
                  <p className="text-[10px] leading-relaxed text-zinc-600 font-medium">
                    SELECT A BODY<br />TO BEGIN TELEMETRY
                  </p>
                </div>
              ) : asteroidLoading ? (
                <div className="space-y-3 flex-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="h-10 w-full bg-zinc-800/40 animate-pulse rounded-lg" />
                  ))}
                </div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex-1 min-h-0 overflow-y-auto space-y-1 pr-1">
                  <DataRow label="Object Name" value={selectedAsteroid?.name} highlight />
                  <DataRow label="Registry ID"   value={selectedAsteroid?.id ?? asteroidId} />
                  <DataRow label="Velocity"       value={`${Number(selectedAsteroid?.close_approach_data?.[0]?.relative_velocity?.kilometers_per_hour || 0).toLocaleString()} km/h`} />
                  <DataRow label="Miss Distance"  value={`${Number(selectedAsteroid?.close_approach_data?.[0]?.miss_distance?.lunar || 0).toFixed(2)} LD`} />
                  <DataRow label="Diameter"       value={`${((selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_min ?? 0) + (selectedAsteroid?.estimated_diameter?.meters?.estimated_diameter_max ?? 0) / 2).toFixed(0)} m`} />
                  <DataRow label="Magnitude"      value={`${selectedAsteroid?.absolute_magnitude_h ?? "—"} H`} />
                  <DataRow label="Approach Date"  value={selectedAsteroid?.close_approach_data?.[0]?.close_approach_date} />

                  <div className="pt-3 mt-3 border-t border-zinc-800/50">
                    <div className={`
                      flex items-center gap-2.5 p-3 rounded-xl border text-xs font-bold transition-colors
                      ${selectedAsteroid?.is_potentially_hazardous_asteroid
                        ? "bg-red-500/8 border-red-500/25 text-red-400"
                        : "bg-emerald-500/8 border-emerald-500/25 text-emerald-400"}
                    `}>
                      {selectedAsteroid?.is_potentially_hazardous_asteroid
                        ? <AlertTriangle size={14} />
                        : <ShieldCheck size={14} />
                      }
                      <span className="tracking-widest text-[10px]">
                        {selectedAsteroid?.is_potentially_hazardous_asteroid ? "CRITICAL HAZARD" : "STABLE / CLEAR"}
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>

            {/* AI Status card */}
            {/* <div className="shrink-0 p-4 bg-zinc-900/30 border border-zinc-800/60 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Cpu size={11} className="text-violet-400 animate-pulse" />
                <span className="text-[9px] font-black uppercase tracking-[0.25em] text-zinc-500">AI Engine</span>
                <span className="ml-auto text-[9px] font-mono text-violet-400 bg-violet-500/10 border border-violet-500/20 px-1.5 py-0.5 rounded-md">ACTIVE</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={aiMsgIdx}
                  initial={{ opacity: 0, x: 4 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -4 }}
                  transition={{ duration: 0.3 }}
                  className="text-[10px] text-zinc-500 leading-relaxed"
                >
                  {AI_MESSAGES[aiMsgIdx]}
                </motion.p>
              </AnimatePresence>
              <div className="mt-2 h-0.5 bg-zinc-800 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-violet-600 to-blue-500 rounded-full"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
                />
              </div>
            </div> */}

            {/* Generate Report */}
            <button
              onClick={handleGenerateReport}
              disabled={!selectedAsteroid}
              className="shrink-0 flex items-center justify-between gap-3 p-4 rounded-2xl bg-blue-600/90 hover:bg-blue-500 disabled:opacity-35 disabled:cursor-not-allowed transition-all group border border-blue-500/50"
            >
              <div className="text-left">
                <p className="text-[9px] font-bold text-blue-200/80 uppercase tracking-widest">Export</p>
                <p className="text-sm font-bold text-white">Generate Report</p>
                <p className="text-[9px] text-blue-300/60 mt-0.5">
                  {selectedAsteroid ? "Downloads JSON" : "Select an asteroid first"}
                </p>
              </div>
              <div className="bg-white/15 p-2.5 rounded-xl group-hover:scale-110 transition-transform shrink-0">
                <Download size={16} />
              </div>
            </button>

          </aside>
        </div>
      </div>
    </main>
  )
}

function DataRow({ label, value, highlight = false }: { label: string; value: string | number | undefined; highlight?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-2 py-2 border-b border-zinc-800/40 last:border-0">
      <p className="text-[9px] text-zinc-600 uppercase font-bold tracking-widest shrink-0">{label}</p>
      <p className={`text-[11px] font-mono text-right break-all ${highlight ? "text-blue-400 font-bold" : "text-zinc-300"}`}>
        {value ?? "---"}
      </p>
    </div>
  )
}

