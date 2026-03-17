"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";

const games = [
  {
    id: "snake",
    title: "NEON SNAKE",
    description: "Navigate through neon grids and grow as long as you can. Experience the classic snake game with high-speed neon aesthetics.",
    image: "/images/snake-thumb.png",
    active: true,
    href: "/games/snake",
    color: "rgba(34, 197, 94, 0.4)"
  },
  {
    id: "tetris",
    title: "TETRIS ARCADE",
    description: "Master the art of falling blocks. Classic strategy game reimagined with modern visual enhancements.",
    image: "/images/tetris-thumb.png",
    active: true,
    href: "/games/tetris",
    color: "rgba(59, 130, 246, 0.4)"
  },
  {
    id: "flappy",
    title: "FLAPPY NEON",
    description: "Test your reflexes in this challenging vertical runner. Navigate through neon pipes and beat your high score.",
    image: "/images/flappy-thumb.png",
    active: true,
    href: "/games/flappy",
    color: "rgba(234, 179, 8, 0.4)"
  },
  {
    id: "xo",
    title: "NEON XO",
    description: "The classic Tic-Tac-Toe battle reimagined. Challenge our AI to a game of strategy with a retro-futuristic twist.",
    image: "/images/xo-thumb.png",
    active: true,
    href: "/games/xo",
    color: "rgba(236, 72, 153, 0.4)"
  },
  {
    id: "typing",
    title: "TYPE BATTLE",
    description: "Speed is your only weapon. Neutralize falling code fragments before they breach your system.",
    image: "/images/typing-thumb.png",
    active: true,
    href: "/games/typing",
    color: "rgba(34, 211, 238, 0.4)"
  },
  {
    id: "chess",
    title: "NEON CHESS",
    description: "Battle the AI in a game of grandmasters. Experience the ultimate clash of minds with stunning neon visuals.",
    image: "/images/chess-thumb.png",
    active: true,
    href: "/games/chess",
    color: "rgba(34, 211, 238, 0.4)"
  }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[#0a0a0a] bg-grid selection:bg-blue-500/30 flex flex-col items-center">
      {/* Navbar - Sticky instead of Fixed to keep flow clean */}
      <nav className="w-full z-50 p-6 flex justify-between items-center backdrop-blur-md border-b border-white/5 sticky top-0 bg-[#0a0a0a]/80">
        <div className="text-xl font-bold tracking-tighter flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <span className="text-white font-serif italic">G</span>
          </div>
          <span className="text-white">GAMER HUB</span>
        </div>
        <div className="flex gap-8 text-sm font-medium text-zinc-400">
          <Link href="/" className="hover:text-white transition-colors">Games</Link>
          <Link href="/about" className="hover:text-white transition-colors">About</Link>
          <Link href="/leaderboards" className="hover:text-white transition-colors">Leaderboards</Link>
        </div>
      </nav>

      {/* Decorative Glows (Using fixed position to avoid pushing content) */}
      <div className="fixed top-[-100px] left-[-100px] w-[500px] h-[500px] bg-blue-600/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-100px] right-[-100px] w-[400px] h-[400px] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none" />

      {/* Content Section */}
      <div className="w-full max-w-7xl mx-auto px-6 py-12 relative z-10">
        {/* Hero Section */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.span 
            className="px-4 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-bold tracking-widest uppercase mb-6 inline-block"
          >
            Level Up Today
          </motion.span>
          <h1 className="text-6xl md:text-8xl font-black mb-6 tracking-tighter italic bg-linear-to-b from-white to-zinc-500 bg-clip-text text-transparent leading-none py-2">
            UNLEASH <br />THE POWER
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
            Discover a collection of classic and modern games reimagined with neon aesthetics and smooth gameplay performance.
          </p>
        </motion.div>

        {/* Game Cards Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-20">
          {games.map((game, idx) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -8 }}
              className={`glass rounded-3xl overflow-hidden group relative flex flex-col border border-white/10 ${!game.active ? 'opacity-60' : ''}`}
            >
              <div className="aspect-video relative overflow-hidden bg-zinc-900">
                {game.image ? (
                  <Image 
                    src={game.image} 
                    alt={game.title} 
                    fill 
                    className="object-cover transition-transform duration-700 group-hover:scale-110" 
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center">
                     <span className="text-zinc-700 font-bold text-4xl mb-2 italic">?</span>
                     <span className="text-zinc-600 font-bold text-[10px] tracking-widest uppercase">Coming Soon</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-linear-to-t from-black via-transparent to-transparent opacity-60" />
              </div>

              <div className="p-8 flex flex-col flex-grow">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-2xl font-black italic tracking-tighter text-white">{game.title}</h3>
                  {game.active && (
                    <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.8)]" />
                  )}
                </div>
                <p className="text-zinc-400 mb-8 flex-grow leading-relaxed font-medium text-sm">
                  {game.description}
                </p>
                
                {game.active ? (
                  <Link href={game.href}>
                    <button className="w-full py-4 rounded-2xl bg-white text-black font-black uppercase tracking-widest text-sm hover:bg-blue-600 hover:text-white transition-all transform active:scale-95 shadow-xl shadow-white/5">
                      Play Now
                    </button>
                  </Link>
                ) : (
                  <button disabled className="w-full py-4 rounded-2xl border border-white/5 text-zinc-600 font-black uppercase tracking-widest text-sm cursor-not-allowed">
                    Locked
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-12 border-t border-white/5 text-center text-zinc-500 text-sm mt-auto bg-[#0a0a0a]">
        <p>© 2026 Gamer Hub. Created for gamers everywhere.</p>
      </footer>
    </main>
  );
}
