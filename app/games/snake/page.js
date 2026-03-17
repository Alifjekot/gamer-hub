"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = "UP";

export default function SnakeGame() {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [score, setScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [highScore, setHighScore] = useState(0);

  const directionRef = useRef(INITIAL_DIRECTION);

  // Generate random food position
  const generateFood = useCallback(() => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Make sure food is not on snake body
      const isOnSnake = snake.some(
        (segment) => segment.x === newFood.x && segment.y === newFood.y
      );
      if (!isOnSnake) break;
    }
    setFood(newFood);
  }, [snake]);

  // Handle Game Over
  const gameOver = useCallback(() => {
    setIsGameOver(true);
    setHighScore((prev) => Math.max(prev, score));
  }, [score]);

  // Sound effects using Web Audio API
  const playEatSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(880, audioCtx.currentTime); // A5
      oscillator.frequency.exponentialRampToValueAtTime(1320, audioCtx.currentTime + 0.1); // E6

      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.1);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  const playGameOverSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = "sawtooth";
      oscillator.frequency.setValueAtTime(220, audioCtx.currentTime);
      oscillator.frequency.linearRampToValueAtTime(110, audioCtx.currentTime + 0.5);

      gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      console.error("Audio error", e);
    }
  };

  // Move snake logic
  const moveSnake = useCallback(() => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = { ...prevSnake[0] };

      switch (directionRef.current) {
        case "UP":
          head.y -= 1;
          break;
        case "DOWN":
          head.y += 1;
          break;
        case "LEFT":
          head.x -= 1;
          break;
        case "RIGHT":
          head.x += 1;
          break;
        default:
          break;
      }

      // Check collision with walls
      if (
        head.x < 0 ||
        head.x >= GRID_SIZE ||
        head.y < 0 ||
        head.y >= GRID_SIZE
      ) {
        gameOver();
        playGameOverSound();
        return prevSnake;
      }

      // Check collision with self
      if (prevSnake.some((segment) => segment.x === head.x && segment.y === head.y)) {
        gameOver();
        playGameOverSound();
        return prevSnake;
      }

      const newSnake = [head, ...prevSnake];

      // Check if food eaten
      if (head.x === food.x && head.y === food.y) {
        setScore((s) => s + 10);
        playEatSound();
        generateFood();
      } else {
        newSnake.pop(); // Remove tail
      }

      return newSnake;
    });
  }, [food, isGameOver, isPaused, generateFood, gameOver]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      switch (e.key) {
        case "ArrowUp":
          if (directionRef.current !== "DOWN") directionRef.current = "UP";
          break;
        case "ArrowDown":
          if (directionRef.current !== "UP") directionRef.current = "DOWN";
          break;
        case "ArrowLeft":
          if (directionRef.current !== "RIGHT") directionRef.current = "LEFT";
          break;
        case "ArrowRight":
          if (directionRef.current !== "LEFT") directionRef.current = "RIGHT";
          break;
        case " ": // Space to pause
          setIsPaused((p) => !p);
          break;
        default:
          break;
      }
      setDirection(directionRef.current);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Game loop
  useEffect(() => {
    if (!gameStarted || isGameOver || isPaused) return;
    const interval = setInterval(moveSnake, INITIAL_SPEED);
    return () => clearInterval(interval);
  }, [moveSnake, gameStarted, isGameOver, isPaused]);

  const restartGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood({ x: 5, y: 5 });
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans">
      <Link 
        href="/"
        className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8 text-center"
      >
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-green-400 to-blue-500 bg-clip-text text-transparent italic tracking-tighter">
          NEON SNAKE
        </h1>
        <div className="flex gap-8 justify-center text-xl font-medium mt-4">
          <div className="bg-zinc-900/50 backdrop-blur-md px-4 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-green-500/10">
            Score: <span className="text-green-400 font-bold">{score}</span>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-md px-4 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-blue-500/10">
            Best: <span className="text-blue-400 font-bold">{highScore}</span>
          </div>
        </div>
      </motion.div>

      <div className="relative p-2 bg-zinc-900 rounded-xl shadow-2xl border-4 border-zinc-800 overflow-hidden">
        {/* Grid Container */}
        <div 
          className="grid gap-px" 
          style={{ 
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            width: "min(90vw, 500px)",
            height: "min(90vw, 500px)",
          }}
        >
          {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
            const x = i % GRID_SIZE;
            const y = Math.floor(i / GRID_SIZE);
            const isSnake = snake.some((s) => s.x === x && s.y === y);
            const isHead = snake[0].x === x && snake[0].y === y;
            const isFood = food.x === x && food.y === y;

            return (
              <div
                key={i}
                className={`relative rounded-[2px] w-full h-full transition-colors duration-200 ${
                  isSnake 
                    ? "bg-green-500 shadow-sm" 
                    : isFood 
                    ? "bg-red-500" 
                    : "bg-zinc-800/20"
                }`}
              >
                {isHead && (
                  <motion.div 
                    layoutId="head"
                    className="absolute inset-0 bg-green-400 rounded-sm shadow-[0_0_15px_rgba(74,222,128,0.5)] z-10"
                  />
                )}
                {isFood && (
                  <motion.div 
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 0.6 }}
                    className="absolute inset-0 bg-red-400 rounded-full shadow-[0_0_15px_rgba(248,113,113,0.5)] z-10 scale-75"
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Start Game Screen */}
        <AnimatePresence>
          {!gameStarted && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-60 p-6 text-center"
            >
              <motion.h2 
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="text-4xl font-black italic tracking-tighter text-white mb-8"
              >
                READY?
              </motion.h2>
              <button
                onClick={() => setGameStarted(true)}
                className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-green-500 hover:text-white uppercase tracking-widest"
              >
                <span className="relative z-10">Start Game</span>
                <div className="absolute inset-0 bg-white group-hover:bg-green-400 blur-xl opacity-20 -z-10" />
              </button>
              <p className="mt-8 text-zinc-500 text-xs uppercase tracking-widest font-bold">Use arrow keys to move</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Game Over Screen */}
        <AnimatePresence>
          {isGameOver && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center z-50 p-6 text-center"
            >
              <motion.h2 
                initial={{ y: 20 }}
                animate={{ y: 0 }}
                className="text-4xl font-bold text-red-500 mb-2 drop-shadow-lg"
              >
                GAME OVER
              </motion.h2>
              <p className="text-zinc-400 mb-6 text-lg">Your score: <span className="text-white font-bold">{score}</span></p>
              <button
                onClick={restartGame}
                className="px-8 py-3 bg-green-500 hover:bg-green-400 text-black font-bold rounded-full transition-all active:scale-95 shadow-lg shadow-green-500/20 uppercase tracking-wider"
              >
                Restart Game
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Pause Screen */}
        <AnimatePresence>
          {isPaused && !isGameOver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-40"
            >
              <div className="bg-white/10 px-6 py-2 rounded-full border border-white/20">
                <p className="text-2xl font-bold text-white mb-0">PAUSED</p>
                <p className="text-xs text-zinc-300 text-center">Press Space to Resume</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-12 text-zinc-500 text-sm flex gap-6">
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">Arrows</kbd> to Move
        </div>
        <div className="flex items-center gap-2">
          <kbd className="px-2 py-1 bg-zinc-800 rounded text-xs border border-zinc-700">Space</kbd> to Pause
        </div>
      </div>
    </div>
  );
}
