"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const COLS = 10;
const ROWS = 20;
const INITIAL_SPEED = 800;

const TETROMINOS = {
  I: { shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], color: "bg-cyan-500 shadow-cyan-500/50" },
  J: { shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]], color: "bg-blue-500 shadow-blue-500/50" },
  L: { shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]], color: "bg-orange-500 shadow-orange-500/50" },
  O: { shape: [[1, 1], [1, 1]], color: "bg-yellow-500 shadow-yellow-500/50" },
  S: { shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]], color: "bg-green-500 shadow-green-500/50" },
  T: { shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]], color: "bg-purple-500 shadow-purple-500/50" },
  Z: { shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]], color: "bg-red-500 shadow-red-500/50" },
};

export default function TetrisGame() {
  const [grid, setGrid] = useState(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
  const [activePiece, setActivePiece] = useState(null);
  const [nextPiece, setNextPiece] = useState(null);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [time, setTime] = useState(0);

  const spawnPiece = useCallback((currentNext = null) => {
    const keys = Object.keys(TETROMINOS);
    
    // Determine which piece to use as active
    let pieceToSpawn;
    if (currentNext) {
      pieceToSpawn = currentNext;
    } else {
      const type = keys[Math.floor(Math.random() * keys.length)];
      const p = TETROMINOS[type];
      pieceToSpawn = { type, ...p };
    }

    // Generate new next piece
    const nextType = keys[Math.floor(Math.random() * keys.length)];
    const nextP = TETROMINOS[nextType];
    const newNext = { 
      type: nextType, 
      shape: nextP.shape, 
      color: nextP.color 
    };
    setNextPiece(newNext);

    const newPiece = {
      pos: { x: Math.floor(COLS / 2) - 1, y: 0 },
      type: pieceToSpawn.type,
      shape: pieceToSpawn.shape,
      color: pieceToSpawn.color,
    };

    if (checkCollision(newPiece, grid)) {
      setIsGameOver(true);
      setGameStarted(false);
      setHighScore(prev => Math.max(prev, score));
    } else {
      setActivePiece(newPiece);
    }
  }, [grid, score]);

  const checkCollision = (piece, currentGrid) => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x]) {
          const newX = piece.pos.x + x;
          const newY = piece.pos.y + y;
          if (
            newX < 0 ||
            newX >= COLS ||
            newY >= ROWS ||
            (newY >= 0 && currentGrid[newY][newX])
          ) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const mergePiece = useCallback(() => {
    const newGrid = grid.map((row) => [...row]);
    activePiece.shape.forEach((row, y) => {
      row.forEach((value, x) => {
        if (value) {
          const newY = activePiece.pos.y + y;
          const newX = activePiece.pos.x + x;
          if (newY >= 0) newGrid[newY][newX] = activePiece.color;
        }
      });
    });

    let linesCleared = 0;
    const finalGrid = newGrid.filter((row) => {
      const isFull = row.every((cell) => cell !== 0);
      if (isFull) linesCleared++;
      return !isFull;
    });

    while (finalGrid.length < ROWS) {
      finalGrid.unshift(Array(COLS).fill(0));
    }

    if (linesCleared > 0) {
      setScore((s) => s + [0, 100, 300, 500, 800][linesCleared]);
      playClearSound();
    }

    setGrid(finalGrid);
    spawnPiece(nextPiece);
  }, [activePiece, grid, spawnPiece, nextPiece]);

  const moveHandler = useCallback((dir) => {
    if (!activePiece || isGameOver || isPaused || !gameStarted) return;
    const newPos = { ...activePiece.pos, x: activePiece.pos.x + dir };
    const movedPiece = { ...activePiece, pos: newPos };
    if (!checkCollision(movedPiece, grid)) {
      setActivePiece(movedPiece);
    }
  }, [activePiece, grid, isGameOver, isPaused, gameStarted]);

  const dropHandler = useCallback(() => {
    if (!activePiece || isGameOver || isPaused || !gameStarted) return;
    const newPos = { ...activePiece.pos, y: activePiece.pos.y + 1 };
    const droppedPiece = { ...activePiece, pos: newPos };
    if (!checkCollision(droppedPiece, grid)) {
      setActivePiece(droppedPiece);
    } else {
      mergePiece();
    }
  }, [activePiece, grid, mergePiece, isGameOver, isPaused, gameStarted]);

  const rotateHandler = useCallback(() => {
    if (!activePiece || isGameOver || isPaused || !gameStarted) return;
    const rotatedShape = activePiece.shape[0].map((_, i) =>
      activePiece.shape.map((row) => row[i]).reverse()
    );
    const rotatedPiece = { ...activePiece, shape: rotatedShape };
    if (!checkCollision(rotatedPiece, grid)) {
      setActivePiece(rotatedPiece);
    }
  }, [activePiece, grid, isGameOver, isPaused, gameStarted]);

  // Game Loop
  useEffect(() => {
    if (!gameStarted || isGameOver || isPaused) return;
    const dropInterval = setInterval(dropHandler, INITIAL_SPEED - Math.min(score / 5, 500));
    return () => clearInterval(dropInterval);
  }, [dropHandler, gameStarted, isGameOver, isPaused, score]);

  // Timer
  useEffect(() => {
    if (!gameStarted || isGameOver || isPaused) return;
    const timer = setInterval(() => setTime(t => t + 1), 1000);
    return () => clearInterval(timer);
  }, [gameStarted, isGameOver, isPaused]);

  // Controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "ArrowLeft") moveHandler(-1);
      if (e.key === "ArrowRight") moveHandler(1);
      if (e.key === "ArrowDown") dropHandler();
      if (e.key === "ArrowUp") rotateHandler();
      if (e.key === " ") setIsPaused((p) => !p);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [moveHandler, dropHandler, rotateHandler]);

  const startGame = () => {
    setGrid(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
    setScore(0);
    setTime(0);
    setIsGameOver(false);
    setIsPaused(false);
    setGameStarted(true);
    
    // Initial piece and next piece
    const keys = Object.keys(TETROMINOS);
    const type1 = keys[Math.floor(Math.random() * keys.length)];
    const p1 = TETROMINOS[type1];
    
    const type2 = keys[Math.floor(Math.random() * keys.length)];
    const p2 = TETROMINOS[type2];
    
    setActivePiece({
      pos: { x: Math.floor(COLS / 2) - 1, y: 0 },
      type: type1,
      shape: p1.shape,
      color: p1.color,
    });
    setNextPiece({ type: type2, shape: p2.shape, color: p2.color });
  };

  const playClearSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(440, audioCtx.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.2);
      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.2);
      oscillator.connect(gainNode).connect(audioCtx.destination);
      oscillator.start(); oscillator.stop(audioCtx.currentTime + 0.2);
    } catch (e) {}
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans">
      <Link href="/" className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent italic tracking-tighter uppercase">
          Tetris Arcade
        </h1>
      </motion.div>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Main Game Board */}
        <div className="relative p-2 bg-zinc-900 rounded-2xl shadow-2xl border-4 border-zinc-800 overflow-hidden box-content">
          <div className="grid gap-px bg-zinc-800/10" style={{ gridTemplateColumns: `repeat(${COLS}, 28px)`, gridTemplateRows: `repeat(${ROWS}, 28px)` }}>
            {grid.map((row, y) =>
              row.map((cell, x) => {
                let colorClasses = cell || "bg-zinc-900/40";
                if (activePiece) {
                  activePiece.shape.forEach((pRow, py) => {
                    pRow.forEach((pValue, px) => {
                      if (pValue && activePiece.pos.y + py === y && activePiece.pos.x + px === x) {
                        colorClasses = activePiece.color;
                      }
                    });
                  });
                }
                return (
                  <div key={`${y}-${x}`} className={`w-full h-full rounded-[4px] border border-white/5 ${colorClasses} transition-colors`} />
                );
              })
            )}
          </div>

          <AnimatePresence>
            {!gameStarted && !isGameOver && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center">
                <h2 className="text-4xl font-black italic text-white mb-8">READY?</h2>
                <button onClick={startGame} className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-blue-500 hover:text-white uppercase tracking-widest">
                  Start Game
                </button>
              </motion.div>
            )}

            {isGameOver && (
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center">
                  <h2 className="text-4xl font-black italic text-red-500 mb-4">GAME OVER</h2>
                  <p className="text-zinc-400 mb-8">Final Score: <span className="text-white font-bold">{score}</span></p>
                  <button onClick={startGame} className="px-8 py-3 bg-blue-500 text-white font-bold rounded-full transition-all active:scale-95 uppercase tracking-wider">
                    Try Again
                  </button>
               </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar */}
        <div className="flex flex-col gap-6 w-48">
          {/* Next Piece */}
          <div className="bg-zinc-900/80 backdrop-blur-md p-6 rounded-3xl border border-zinc-800 shadow-xl">
             <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-4">Next</h3>
             <div className="flex items-center justify-center h-20">
               {nextPiece ? (
                 <div className="grid gap-px" style={{ gridTemplateColumns: `repeat(${nextPiece.shape[0].length}, 20px)` }}>
                   {nextPiece.shape.map((row, y) => 
                     row.map((cell, x) => (
                       <div key={`${y}-${x}`} className={`w-5 h-5 rounded-[3px] ${cell ? nextPiece.color : "bg-transparent"}`} />
                     ))
                   )}
                 </div>
               ) : (
                 <div className="text-zinc-800 font-bold">?</div>
               )}
             </div>
          </div>

          {/* Stats */}
          <div className="bg-zinc-900/80 backdrop-blur-md p-6 rounded-3xl border border-zinc-800 shadow-xl flex flex-col gap-6">
             <div>
               <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-1">Score</h3>
               <p className="text-2xl font-black italic text-blue-400 leading-none">{score}</p>
             </div>
             <div>
               <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-1">Best</h3>
               <p className="text-2xl font-black italic text-purple-400 leading-none">{highScore}</p>
             </div>
             <div>
               <h3 className="text-xs font-black text-zinc-500 uppercase tracking-widest mb-1">Time</h3>
               <p className="text-2xl font-black italic text-white leading-none font-mono">{formatTime(time)}</p>
             </div>
          </div>
        </div>
      </div>

      <div className="mt-12 text-zinc-500 text-sm flex flex-wrap justify-center gap-6">
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">← →</kbd> Move
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">↑</kbd> Rotate
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">↓</kbd> Drop
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">Space</kbd> Pause
        </div>
      </div>
    </div>
  );
}
