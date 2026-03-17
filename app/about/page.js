"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const stats = [
  { label: "Active Players", value: "12.5K+", color: "text-blue-400" },
  { label: "Games Played", value: "1.2M", color: "text-purple-400" },
  { label: "High Scores", value: "85K", color: "text-green-400" },
];

const team = [
  { 
    name: "Alif Fitri", 
    role: "Visionary Core Architect", 
    bio: "A master of both code and design, Alif Fitri is the genius force behind Gamer Hub. With an unparalleled eye for detail and a passion for redefining digital entertainment, he has single-handedly engineered this ultra-performance arcade ecosystem. From the buttery-smooth 60FPS physics to the breathtaking neon-glass aesthetics, Alif's work represents the pinnacle of modern web development and gaming innovation." 
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] bg-grid selection:bg-blue-500/30 flex flex-col items-center">
      {/* Navbar */}
      <nav className="w-full z-50 p-6 flex justify-between items-center backdrop-blur-md border-b border-white/5 sticky top-0 bg-[#0a0a0a]/80">
        <Link href="/" className="text-xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-serif italic">G</span>
          </div>
          <span className="text-white">GAMER HUB</span>
        </Link>
        <div className="flex gap-8 text-sm font-medium text-zinc-400">
          <Link href="/" className="hover:text-white transition-colors">Games</Link>
          <Link href="/about" className="text-white transition-colors">About</Link>
          <Link href="/leaderboards" className="hover:text-white transition-colors">Leaderboards</Link>
        </div>
      </nav>

      <div className="w-full max-w-4xl mx-auto px-6 py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tighter italic bg-linear-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-none">
            OUR MISSION
          </h1>
          <p className="text-zinc-400 text-xl font-medium max-w-2xl mx-auto leading-relaxed">
            Reimagining the golden age of arcade gaming for the modern web. We combine classic addictive loops with high-end performance and neon aesthetics.
          </p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-24">
          {stats.map((stat, idx) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              className="glass p-8 rounded-3xl border border-white/5 text-center"
            >
              <h3 className={`text-4xl font-black mb-2 ${stat.color}`}>{stat.value}</h3>
              <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tech Section */}
        <div className="glass p-12 rounded-[40px] border border-white/5 mb-24 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-blue-600/10 blur-[100px] -z-10" />
          <h2 className="text-3xl font-black italic mb-6">THE TECHNOLOGY</h2>
          <div className="space-y-6 text-zinc-400 leading-relaxed font-medium text-lg">
            <p>Built with <span className="text-white bg-white/5 px-2 py-1 rounded">Next.js 15</span> and <span className="text-white bg-white/5 px-2 py-1 rounded">Tailwind CSS 4</span>, Gamer Hub uses edge-computed physics to ensure that every jump in Flappy Neon and every turn in Snake feels instant.</p>
            <p>Our custom <span className="text-white italic">Neon Engine</span> handles animations via Framer Motion, providing that signature buttery-smooth 60FPS experience even on mobile devices.</p>
          </div>
        </div>

        {/* Team Section */}
        <div className="text-center mt-32">
          <h2 className="text-3xl font-black italic mb-12">THE CREATOR</h2>
          <div className="max-w-2xl mx-auto">
            {team.map((member) => (
              <motion.div 
                key={member.name} 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-left p-10 rounded-[40px] bg-zinc-900/50 border border-white/5 glass relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/5 blur-3xl -z-10" />
                <h4 className="text-2xl font-black text-white mb-1 uppercase italic tracking-tight">{member.name}</h4>
                <p className="text-blue-400 text-sm font-black uppercase tracking-[0.2em] mb-6">{member.role}</p>
                <p className="text-zinc-400 leading-relaxed text-lg font-medium">{member.bio}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      <footer className="w-full py-12 border-t border-white/5 text-center text-zinc-500 text-sm mt-auto">
        <p>© 2026 Gamer Hub. Powering the future of retro gaming.</p>
      </footer>
    </main>
  );
}
