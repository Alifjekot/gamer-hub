"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const GRAVITY = 0.6;
const JUMP_STRENGTH = -8;
const PIPE_SPEED = 3.5;
const PIPE_SPAWN_RATE = 1500; // ms
const PIPE_WIDTH = 60;
const PIPE_GAP = 180;
const BIRD_SIZE = 34;
const GAME_WIDTH = 400;
const GAME_HEIGHT = 600;

export default function FlappyBird() {
  const [birdY, setBirdY] = useState(GAME_HEIGHT / 2);
  const [birdVelocity, setBirdVelocity] = useState(0);
  const [pipes, setPipes] = useState([]);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  
  const gameLoopRef = useRef();
  const lastPipeSpawnRef = useRef(0);

  const playJumpSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(400, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      oscillator.connect(gainNode).connect(audioCtx.destination);
      oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}
  };

  const jump = useCallback(() => {
    if (isGameOver) return;
    if (!gameStarted) {
      setGameStarted(true);
    }
    setBirdVelocity(JUMP_STRENGTH);
    playJumpSound();
  }, [isGameOver, gameStarted]);

  const gameOver = useCallback(() => {
    setIsGameOver(true);
    setGameStarted(false);
    setHighScore(prev => Math.max(prev, score));
  }, [score]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.code === "Space" || e.code === "ArrowUp") {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [jump]);

  useEffect(() => {
    if (!gameStarted || isGameOver) return;

    const gameLoop = (time) => {
      // Update bird
      setBirdY(y => {
        const nextY = y + birdVelocity;
        if (nextY > GAME_HEIGHT - BIRD_SIZE || nextY < 0) {
          gameOver();
          return y;
        }
        return nextY;
      });
      setBirdVelocity(v => v + GRAVITY);

      // Update pipes
      if (time - lastPipeSpawnRef.current > PIPE_SPAWN_RATE) {
        const gapTop = Math.random() * (GAME_HEIGHT - PIPE_GAP - 100) + 50;
        setPipes(p => [...p, { x: GAME_WIDTH, gapTop, passed: false }]);
        lastPipeSpawnRef.current = time;
      }

      setPipes(p => {
        const nextPipes = p
          .map(pipe => ({ ...pipe, x: pipe.x - PIPE_SPEED }))
          .filter(pipe => pipe.x > -PIPE_WIDTH);
        
        // Check collision and scoring
        nextPipes.forEach(pipe => {
          // Bird is at x=50
          const birdX = 50;
          if (
            birdX + BIRD_SIZE > pipe.x &&
            birdX < pipe.x + PIPE_WIDTH
          ) {
            // Collision check
            setBirdY(currentY => {
                if (currentY < pipe.gapTop || currentY + BIRD_SIZE > pipe.gapTop + PIPE_GAP) {
                    gameOver();
                }
                return currentY;
            });
          }

          if (!pipe.passed && pipe.x < birdX) {
            pipe.passed = true;
            setScore(s => s + 1);
          }
        });

        return nextPipes;
      });

      gameLoopRef.current = requestAnimationFrame(gameLoop);
    };

    gameLoopRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(gameLoopRef.current);
  }, [gameStarted, isGameOver, birdVelocity, gameOver]);

  const startGame = () => {
    setBirdY(GAME_HEIGHT / 2);
    setBirdVelocity(0);
    setPipes([]);
    setScore(0);
    setIsGameOver(false);
    setGameStarted(true);
    lastPipeSpawnRef.current = performance.now();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans overflow-hidden">
      <Link href="/" className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors z-50">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent italic tracking-tighter uppercase">
          Flappy Neon
        </h1>
        <div className="flex gap-4 justify-center text-xl font-medium mt-4">
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-yellow-500/10">
            Score: <span className="text-yellow-400 font-bold">{score}</span>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-orange-500/10">
            Best: <span className="text-orange-400 font-bold">{highScore}</span>
          </div>
        </div>
      </motion.div>

      <div 
        onClick={jump}
        className="relative bg-zinc-900 rounded-3xl shadow-2xl border-4 border-zinc-800 overflow-hidden cursor-pointer active:scale-[0.99] transition-transform"
        style={{ width: GAME_WIDTH, height: GAME_HEIGHT }}
      >
        {/* Bird */}
        <div 
          className="absolute left-[50px] z-20 transition-transform duration-100"
          style={{ 
            top: birdY, 
            width: BIRD_SIZE, 
            height: BIRD_SIZE,
            transform: `rotate(${Math.min(birdVelocity * 3, 90)}deg)` 
          }}
        >
          <div className="w-full h-full bg-yellow-400 rounded-lg shadow-[0_0_15px_rgba(250,204,21,0.6)] border-2 border-yellow-200" />
          <div className="absolute top-1 right-1 w-2 h-2 bg-black rounded-full" />
        </div>

        {/* Pipes */}
        {pipes.map((pipe, i) => (
          <div key={i}>
            {/* Top Pipe */}
            <div 
              className="absolute bg-linear-to-b from-green-500 to-green-600 border-x-2 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
              style={{ left: pipe.x, top: 0, width: PIPE_WIDTH, height: pipe.gapTop }}
            />
            {/* Bottom Pipe */}
            <div 
              className="absolute bg-linear-to-t from-green-500 to-green-600 border-x-2 border-green-400 shadow-[0_0_20px_rgba(34,197,94,0.3)]"
              style={{ left: pipe.x, top: pipe.gapTop + PIPE_GAP, width: PIPE_WIDTH, height: GAME_HEIGHT - (pipe.gapTop + PIPE_GAP) }}
            />
          </div>
        ))}

        {/* Overlays */}
        <AnimatePresence>
          {!gameStarted && !isGameOver && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-6 text-center">
              <h2 className="text-4xl font-black italic text-white mb-8 tracking-tighter">READY TO FLY?</h2>
              <button 
                onClick={(e) => { e.stopPropagation(); startGame(); }}
                className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-yellow-400 hover:text-white uppercase tracking-widest text-lg"
              >
                Start Game
              </button>
              <p className="mt-8 text-zinc-500 text-xs uppercase tracking-widest font-bold">Press Space or Tap to jump</p>
            </motion.div>
          )}

          {isGameOver && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center p-6">
                <h2 className="text-4xl font-black italic text-red-500 mb-2 tracking-tighter">WIPED OUT</h2>
                <p className="text-zinc-400 mb-8 text-lg font-medium">Final Score: <span className="text-white font-bold">{score}</span></p>
                <button 
                    onClick={(e) => { e.stopPropagation(); startGame(); }}
                    className="px-8 py-4 bg-yellow-400 text-black font-black rounded-2xl transition-all active:scale-95 uppercase tracking-widest hover:bg-yellow-300 shadow-xl shadow-yellow-500/20"
                >
                  Restart Now
                </button>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 text-zinc-500 text-sm flex gap-6 font-bold uppercase tracking-widest">
        <span>Space / Tap to Jump</span>
      </div>
    </div>
  );
}
