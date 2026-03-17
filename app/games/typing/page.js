"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const WORDS = [
  "neon", "grid", "power", "pixel", "laser", "arcade", "matrix", "cyber", "vector",
  "proton", "galaxy", "system", "engine", "glitch", "future", "signal", "photon",
  "plasma", "vortex", "quartz", "shadow", "binary", "syntax", "module", "bypass"
];

const INITIAL_SPEED = 0.5;
const SPAWN_RATE = 4000;

export default function TypingBattle() {
  const [wordList, setWordList] = useState([]);
  const [inputText, setInputText] = useState("");
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [level, setLevel] = useState(1);

  const requestRef = useRef();
  const lastSpawnRef = useRef(0);
  const gameAreaRef = useRef();

  const spawnWord = useCallback(() => {
    const word = WORDS[Math.floor(Math.random() * WORDS.length)];
    const x = Math.random() * 80 + 10; // 10% to 90%
    setWordList(prev => [...prev, { 
      id: Date.now(), 
      text: word, 
      x: `${x}%`, 
      y: -20,
      completed: "" 
    }]);
  }, []);

  const gameOver = useCallback(() => {
    setIsGameOver(true);
    setGameStarted(false);
    setHighScore(prev => Math.max(prev, score));
  }, [score]);

  useEffect(() => {
    if (!gameStarted || isGameOver) return;

    const gameLoop = (time) => {
      if (time - lastSpawnRef.current > SPAWN_RATE / (1 + level * 0.08)) {
        spawnWord();
        lastSpawnRef.current = time;
      }

      setWordList(prev => {
        const nextWords = prev.map(w => ({ ...w, y: w.y + INITIAL_SPEED * (1 + level * 0.03) }));
        
        // Check if any word hit the bottom
        if (nextWords.some(w => w.y > 90)) {
          gameOver();
          return prev;
        }
        return nextWords;
      });

      requestRef.current = requestAnimationFrame(gameLoop);
    };

    requestRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameStarted, isGameOver, level, spawnWord, gameOver]);

  const handleInputChange = (e) => {
    const val = e.target.value.toLowerCase();
    setInputText(val);

    const targetIndex = wordList.findIndex(w => w.text === val);
    if (targetIndex !== -1) {
      // Clear the word
      setWordList(prev => prev.filter((_, i) => i !== targetIndex));
      setInputText("");
      setScore(s => {
        const newScore = s + 10;
        if (newScore % 100 === 0) setLevel(l => l + 1);
        return newScore;
      });
      playSuccessSound();
    }
  };

  const playSuccessSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(440, audioCtx.currentTime + 0.1);
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
      oscillator.connect(gainNode).connect(audioCtx.destination);
      oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}
  };

  const startGame = () => {
    setWordList([]);
    setInputText("");
    setScore(0);
    setLevel(1);
    setIsGameOver(false);
    setGameStarted(true);
    lastSpawnRef.current = performance.now();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans overflow-hidden">
      <Link href="/" className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors z-50">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center uppercase">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-cyan-400 to-blue-600 bg-clip-text text-transparent italic tracking-tighter">
          TYPE BATTLE
        </h1>
        <div className="flex gap-4 justify-center text-xl font-medium mt-4">
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-cyan-500/10">
            Score: <span className="text-cyan-400 font-bold">{score}</span>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-blue-500/10">
            Level: <span className="text-blue-400 font-bold">{level}</span>
          </div>
        </div>
      </motion.div>

      <div 
        ref={gameAreaRef}
        className="relative w-full max-w-2xl h-[500px] bg-zinc-900/50 rounded-[40px] shadow-2xl border-4 border-zinc-800 overflow-hidden mb-8"
      >
        {/* Falling Words */}
        <AnimatePresence>
          {wordList.map((word) => (
            <motion.div
              key={word.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="absolute text-2xl font-black italic tracking-tighter uppercase whitespace-nowrap"
              style={{ left: word.x, top: `${word.y}%` }}
            >
              <span className="text-white drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">{word.text}</span>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Danger Zone */}
        <div className="absolute bottom-0 w-full h-[10%] bg-linear-to-t from-red-500/20 to-transparent border-t border-red-500/30" />

        <AnimatePresence>
          {!gameStarted && !isGameOver && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-50 p-6 text-center">
              <h2 className="text-4xl font-black italic text-white mb-8 tracking-tighter">READY TO TYPE?</h2>
              <button 
                onClick={startGame}
                className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-cyan-500 hover:text-white uppercase tracking-widest text-lg"
              >
                Start Battle
              </button>
              <p className="mt-8 text-zinc-500 text-xs uppercase tracking-widest font-bold">Type the falling words before they hit the bottom</p>
            </motion.div>
          )}

          {isGameOver && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center p-6">
                <h2 className="text-5xl font-black italic text-red-500 mb-2 tracking-tighter uppercase">OVERRUN!</h2>
                <p className="text-zinc-400 mb-8 text-lg font-medium">Capture Score: <span className="text-white font-bold">{score}</span></p>
                <button 
                    onClick={startGame}
                    className="px-8 py-4 bg-cyan-500 text-white font-black rounded-2xl transition-all active:scale-95 uppercase tracking-widest hover:bg-cyan-400 shadow-xl shadow-cyan-500/20"
                >
                  Regain Control
                </button>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full max-w-sm relative">
        <input
          type="text"
          value={inputText}
          onChange={handleInputChange}
          disabled={!gameStarted || isGameOver}
          placeholder={gameStarted ? "TYPE HERE..." : "PRESS START ABOVE"}
          className="w-full bg-zinc-900 border-2 border-zinc-800 rounded-2xl px-6 py-4 text-center text-xl font-black uppercase tracking-widest outline-hidden focus:border-cyan-500 transition-colors shadow-2xl placeholder:text-zinc-700"
          autoFocus
        />
        <div className="absolute -bottom-8 left-0 w-full text-center">
            <span className="text-[10px] text-zinc-500 font-black tracking-[0.4em] uppercase">Input Terminal</span>
        </div>
      </div>
    </div>
  );
}
