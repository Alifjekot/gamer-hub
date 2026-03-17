"use client";

import { motion } from "framer-motion";
import Link from "next/link";

const leaders = {
  snake: [
    { name: "NeoCipher", score: 4200, rank: 1, avatar: "🟢" },
    { name: "GhostPixel", score: 3850, rank: 2, avatar: "🟩" },
    { name: "RetroKing", score: 3600, rank: 3, avatar: "🐲" },
  ],
  tetris: [
    { name: "BlockMaster", score: 125400, rank: 1, avatar: "🟦" },
    { name: "LineClear7", score: 110200, rank: 2, avatar: "🟪" },
    { name: "ArcadeGod", score: 95000, rank: 3, avatar: "🕹️" },
  ],
  flappy: [
    { name: "WingIt", score: 452, rank: 1, avatar: "🐣" },
    { name: "SkyRunner", score: 398, rank: 2, avatar: "🦅" },
    { name: "NeonBird", score: 320, rank: 3, avatar: "🦆" },
  ],
  xo: [
    { name: "X-God", score: 154, rank: 1, avatar: "❌" },
    { name: "OG-Player", score: 142, rank: 2, avatar: "⭕" },
    { name: "Tactician", score: 128, rank: 3, avatar: "🧠" },
  ],
  typing: [
    { name: "FastFingers", score: 2500, rank: 1, avatar: "⌨️" },
    { name: "KeyboardCat", score: 2150, rank: 2, avatar: "🐱" },
    { name: "TurboTypist", score: 1800, rank: 3, avatar: "🔥" },
  ],
  chess: [
    { name: "GrandmasterV", score: 2840, rank: 1, avatar: "👑" },
    { name: "DeepNeon", score: 2750, rank: 2, avatar: "🤖" },
    { name: "CheckmateX", score: 2600, rank: 3, avatar: "♟️" },
  ]
};

const GameLeaderboard = ({ title, data, color }) => (
  <div className="glass rounded-[40px] border border-white/5 overflow-hidden flex flex-col">
    <div className={`p-8 bg-linear-to-b ${color} to-transparent opacity-90`}>
      <h3 className="text-2xl font-black italic tracking-tighter text-white uppercase">{title}</h3>
      <p className="text-white/60 text-xs font-bold uppercase tracking-widest mt-1">All Time Legends</p>
    </div>
    <div className="p-6 flex flex-col gap-4">
      {data.map((player, idx) => (
        <motion.div 
          key={player.name}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: idx * 0.1 }}
          className="flex items-center justify-between p-4 rounded-2xl bg-white/5 border border-white/5 hover:bg-white/10 transition-colors"
        >
          <div className="flex items-center gap-4">
            <span className={`text-xl font-black ${idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-zinc-400' : 'text-orange-400'}`}>
              #{player.rank}
            </span>
            <div className="text-2xl">{player.avatar}</div>
            <span className="font-bold text-white tracking-tight">{player.name}</span>
          </div>
          <span className="font-mono font-black text-xl text-white/40">{player.score.toLocaleString()}</span>
        </motion.div>
      ))}
    </div>
  </div>
);

export default function LeaderboardPage() {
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
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
          <Link href="/leaderboards" className="text-white transition-colors">Leaderboards</Link>
        </div>
      </nav>

      <div className="w-full max-w-7xl mx-auto px-6 py-20 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-16"
        >
          <h1 className="text-5xl md:text-8xl font-black mb-6 tracking-tighter italic bg-linear-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-none">
            HALL OF FAME
          </h1>
          <p className="text-zinc-500 text-lg font-bold uppercase tracking-[0.3em]">Where legends are born</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          <GameLeaderboard title="Neon Snake" data={leaders.snake} color="from-green-600/20" />
          <GameLeaderboard title="Tetris Arcade" data={leaders.tetris} color="from-blue-600/20" />
          <GameLeaderboard title="Flappy Neon" data={leaders.flappy} color="from-yellow-600/20" />
          <GameLeaderboard title="Neon XO" data={leaders.xo} color="from-pink-600/20" />
          <GameLeaderboard title="Type Battle" data={leaders.typing} color="from-cyan-600/20" />
          <GameLeaderboard title="Neon Chess" data={leaders.chess} color="from-blue-600/20" />
        </div>

        <div className="glass p-10 rounded-[40px] border border-white/5 text-center">
          <h4 className="text-xl font-black italic mb-2 tracking-tighter">WANT YOUR NAME HERE?</h4>
          <p className="text-zinc-500 font-medium mb-8">Reach the top scores and climb the ranks of Gamer Hub.</p>
          <Link href="/">
             <button className="px-10 py-4 bg-white text-black font-black uppercase tracking-widest text-sm rounded-2xl hover:bg-blue-600 hover:text-white transition-all transform active:scale-95 shadow-2xl">
                Ready to compete?
             </button>
          </Link>
        </div>
      </div>

      <footer className="w-full py-12 border-t border-white/5 text-center text-zinc-500 text-sm mt-auto">
        <p>© 2026 Gamer Hub. All scores are locally verified.</p>
      </footer>
    </main>
  );
}
