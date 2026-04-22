"use client"

import { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import { Lock, Mail, ShieldCheck, Terminal, Orbit, Radio, Activity } from "lucide-react"

// --- STARFIELD COMPONENT ---
const Starfield = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    let stars: { x: number; y: number; size: number; speed: number; opacity: number }[] = []
    let mouse = { x: -1000, y: -1000 }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.scale(dpr, dpr)
      canvas.style.width = `${window.innerWidth}px`
      canvas.style.height = `${window.innerHeight}px`
      initStars()
    }

    const initStars = () => {
      stars = []
      // Density based on screen area
      const count = Math.floor((window.innerWidth * window.innerHeight) / 4000)
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          size: Math.random() * 1.5,
          speed: Math.random() * 0.05,
          opacity: Math.random(),
        })
      }
    }

    const handleMouseMove = (e: MouseEvent | TouchEvent) => {
      if ("touches" in e) {
        mouse.x = e.touches[0].clientX
        mouse.y = e.touches[0].clientY
      } else {
        mouse.x = e.clientX
        mouse.y = e.clientY
      }
    }

    const animate = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      stars.forEach((star) => {
        star.y -= star.speed
        if (star.y < 0) star.y = window.innerHeight

        const dx = mouse.x - star.x
        const dy = mouse.y - star.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        const maxDist = 120

        let displayX = star.x
        let displayY = star.y

        if (dist < maxDist) {
          const force = (maxDist - dist) / maxDist
          displayX -= dx * force * 0.2
          displayY -= dy * force * 0.2
        }

        ctx.fillStyle = star.opacity > 0.8 
          ? `rgba(59, 130, 246, ${star.opacity})` 
          : `rgba(255, 255, 255, ${star.opacity})`
        
        ctx.beginPath()
        ctx.arc(displayX, displayY, star.size, 0, Math.PI * 2)
        ctx.fill()
      })
      requestAnimationFrame(animate)
    }

    window.addEventListener("resize", resize)
    window.addEventListener("mousemove", handleMouseMove)
    window.addEventListener("touchstart", handleMouseMove)
    resize()
    animate()

    return () => {
      window.removeEventListener("resize", resize)
      window.removeEventListener("mousemove", handleMouseMove)
      window.removeEventListener("touchstart", handleMouseMove)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0" />
}

// --- MAIN LOGIN COMPONENT ---
export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !password) {
      setError("SYS_ERROR: CREDENTIAL_VACUUM_DETECTED")
      return
    }
    setIsLoading(true)
    setError("")
    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || "AUTHENTICATION_FAILURE")
        setIsLoading(false)
        return
      }
      localStorage.setItem("token", data.token)
      setIsLoading(false)
      router.push("/")
    } catch (err) {
      setError("NETWORK_ERROR: Unable to reach uplink.")
      setIsLoading(false)
    }
  }

  return (
    <main className="h-screen bg-[#050505] text-zinc-100 flex items-center justify-center overflow-hidden font-sans selection:bg-blue-500/30">
      
      <Starfield />
      
      {/* Ambient backgrounds */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-[10%] -left-[5%] w-[50%] md:w-[35%] h-[35%] bg-blue-900/10 blur-[80px] md:blur-[140px] rounded-full" />
        <div className="absolute bottom-[0%] -right-[5%] w-[40%] md:w-[25%] h-[25%] bg-violet-900/10 blur-[80px] md:blur-[120px] rounded-full" />
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(255,255,255,0.1)_50%)] bg-[length:100%_4px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-[420px] px-4 md:px-6"
      >
        {/* ── HEADER ───────────────────────────────────────── */}
        <div className="text-center mb-6 md:mb-8">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_10px_rgba(59,130,246,0.6)] animate-pulse" />
            <h1 className="text-xl md:text-2xl font-black tracking-tighter uppercase italic">
              Space <span className="text-blue-500">Expo</span>
            </h1>
          </div>
          <p className="text-zinc-600 text-[8px] md:text-[9px] font-bold tracking-[0.3em] md:tracking-[0.4em] uppercase">
            Restricted System Access
          </p>
        </div>

        {/* ── TERMINAL BOX ─────────────────────────── */}
        <div className="bg-zinc-900/20 border border-zinc-800/60 backdrop-blur-md p-6 md:p-8 rounded-sm shadow-[0_20px_60px_rgba(0,0,0,0.8)] relative group/card">
          
          {/* Corner Accents - Hidden on very small screens for cleanliness */}
          <div className="absolute -top-px -left-px w-6 h-6 md:w-8 md:h-8 border-t border-l border-blue-500/50 group-hover/card:w-10 group-hover/card:h-10 md:group-hover/card:w-12 md:group-hover/card:h-12 transition-all duration-500" />
          <div className="absolute -bottom-px -right-px w-6 h-6 md:w-8 md:h-8 border-b border-r border-blue-500/50 group-hover/card:w-10 group-hover/card:h-10 md:group-hover/card:w-12 md:group-hover/card:h-12 transition-all duration-500" />

          <form onSubmit={handleSubmit} className="space-y-4 md:space-y-6">
            <div className="space-y-2">
              <label className="text-[9px] md:text-[10px] uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
                <Terminal size={12} className="text-blue-500" /> Operator_ID
              </label>
              <input 
                type="email" 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                className="w-full bg-black/40 border border-zinc-800 px-4 py-2.5 md:py-3 text-xs md:text-sm font-mono text-blue-100 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-zinc-800"
                placeholder="USER@AGENCY.LOCAL"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[9px] md:text-[10px] uppercase font-black tracking-widest text-zinc-500 flex items-center gap-2">
                <Lock size={12} className="text-blue-500" /> Encryption_Key
              </label>
              <input 
                type="password" 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                className="w-full bg-black/40 border border-zinc-800 px-4 py-2.5 md:py-3 text-xs md:text-sm font-mono text-blue-100 focus:outline-none focus:border-blue-500/50 transition-all placeholder:text-zinc-800"
                placeholder="••••••••"
              />
            </div>

            <AnimatePresence>
              {error && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: "auto" }}
                  className="text-[9px] font-mono text-red-400 border border-red-500/20 p-2 md:p-3 bg-red-500/5 text-center uppercase tracking-tighter overflow-hidden"
                >
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full group/btn bg-blue-600/10 border border-blue-500/40 hover:bg-blue-600 hover:text-white text-blue-400 font-bold py-2.5 md:py-3 uppercase tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-xs transition-all flex items-center justify-center gap-3 active:scale-[0.98]"
            >
              {isLoading ? (
                <Activity size={14} className="animate-pulse" />
              ) : (
                <>
                  <span>Initialize Uplink</span>
                  <Radio size={14} className="hidden sm:inline group-hover/btn:animate-ping" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 md:mt-8 flex flex-col items-center gap-4">
            <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-zinc-800 to-transparent" />
            <Link 
              href="/signup" 
              className="text-[9px] font-bold text-zinc-600 hover:text-blue-400 uppercase tracking-widest transition-colors flex items-center gap-2"
            >
              <ShieldCheck size={12} /> Request Terminal Access
            </Link>
          </div>
        </div>

        {/* ── SYSTEM STATUS FOOTER ─────────────────────────── */}
        <div className="mt-4 md:mt-6 flex items-center justify-between opacity-30 px-1">
          <div className="flex items-center gap-2 md:gap-3">
            <span className="text-[7px] md:text-[8px] font-mono uppercase tracking-widest">End to End Encryption</span>
          </div>
          <span className="text-[7px] md:text-[8px] font-mono uppercase">Ver: 2.0.4-Stable</span>
        </div>
      </motion.div>
    </main>
  )
}