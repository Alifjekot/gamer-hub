"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

export default function TicTacToe() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [isXNext, setIsXNext] = useState(true);
  const [winner, setWinner] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [score, setScore] = useState({ x: 0, o: 0 });
  const [difficulty, setDifficulty] = useState("medium"); // easy, medium, hard

  const calculateWinner = (squares) => {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // cols
      [0, 4, 8], [2, 4, 6]             // diagonals
    ];
    for (let i = 0; i < lines.length; i++) {
      const [a, b, c] = lines[i];
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return squares[a];
      }
    }
    return squares.includes(null) ? null : "Draw";
  };

  const minimax = (tempBoard, depth, isMaximizing) => {
    const result = calculateWinner(tempBoard);
    if (result === "O") return 10 - depth;
    if (result === "X") return depth - 10;
    if (result === "Draw") return 0;

    if (isMaximizing) {
      let bestScore = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = "O";
          let score = minimax(tempBoard, depth + 1, false);
          tempBoard[i] = null;
          bestScore = Math.max(score, bestScore);
        }
      }
      return bestScore;
    } else {
      let bestScore = Infinity;
      for (let i = 0; i < 9; i++) {
        if (tempBoard[i] === null) {
          tempBoard[i] = "X";
          let score = minimax(tempBoard, depth + 1, true);
          tempBoard[i] = null;
          bestScore = Math.min(score, bestScore);
        }
      }
      return bestScore;
    }
  };

  const getBestMove = (currentBoard) => {
    let bestScore = -Infinity;
    let move = -1;
    for (let i = 0; i < 9; i++) {
      if (currentBoard[i] === null) {
        currentBoard[i] = "O";
        let score = minimax(currentBoard, 0, false);
        currentBoard[i] = null;
        if (score > bestScore) {
          bestScore = score;
          move = i;
        }
      }
    }
    return move;
  };

  const handleClick = (i) => {
    if (winner || board[i] || !gameStarted || !isXNext) return;
    
    const newBoard = [...board];
    newBoard[i] = "X";
    setBoard(newBoard);
    setIsXNext(false);
    
    const result = calculateWinner(newBoard);
    if (result) {
      setWinner(result);
      if (result === "X") setScore(s => ({ ...s, x: s.x + 1 }));
    }
  };

  // AI Move Logic
  useEffect(() => {
    if (!isXNext && !winner && gameStarted) {
      const timer = setTimeout(() => {
        const availableMoves = board.map((val, idx) => val === null ? idx : null).filter(val => val !== null);
        if (availableMoves.length === 0) return;

        let move;
        if (difficulty === "easy") {
          // Completely random
          move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        } else if (difficulty === "medium") {
          // 40% chance of making a random move, 60% chance of making the best move
          if (Math.random() < 0.4) {
            move = availableMoves[Math.floor(Math.random() * availableMoves.length)];
          } else {
            move = getBestMove([...board]);
          }
        } else {
          // Hard: Always make the best move
          move = getBestMove([...board]);
        }

        if (move !== -1) {
          const newBoard = [...board];
          newBoard[move] = "O";
          setBoard(newBoard);
          setIsXNext(true);
          
          const result = calculateWinner(newBoard);
          if (result) {
            setWinner(result);
            if (result === "O") setScore(s => ({ ...s, o: s.o + 1 }));
          }
        }
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [isXNext, winner, board, gameStarted, difficulty]);

  const resetGame = () => {
    setBoard(Array(9).fill(null));
    setIsXNext(true);
    setWinner(null);
    setGameStarted(true);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans uppercase">
      <Link href="/" className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors z-50 normal-case">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center w-full max-w-md">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent italic tracking-tighter">
          NEON XO
        </h1>
        
        {/* Difficulty Selection */}
        <div className="flex justify-center gap-2 mt-6 mb-8">
            {["easy", "medium", "hard"].map((lvl) => (
                <button
                    key={lvl}
                    onClick={() => {
                        setDifficulty(lvl);
                        if (gameStarted) resetGame();
                    }}
                    className={`px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest transition-all border ${
                        difficulty === lvl 
                        ? "bg-white text-black border-white shadow-lg shadow-white/20" 
                        : "bg-transparent text-zinc-500 border-zinc-800 hover:border-zinc-600"
                    }`}
                >
                    {lvl}
                </button>
            ))}
        </div>

        <div className="flex gap-4 justify-center text-xl font-medium">
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-pink-500/10">
            You: <span className="text-pink-400 font-bold">{score.x}</span>
          </div>
          <div className="bg-zinc-900/50 backdrop-blur-md px-6 py-2 rounded-2xl border border-zinc-800 shadow-xl shadow-violet-500/10">
            AI: <span className="text-violet-400 font-bold">{score.o}</span>
          </div>
        </div>
      </motion.div>

      <div className="relative p-4 bg-zinc-900 rounded-[40px] shadow-2xl border-4 border-zinc-800 overflow-hidden box-content w-72 h-72 md:w-80 md:h-80">
        <div className="grid grid-cols-3 grid-rows-3 gap-3 w-full h-full">
          {board.map((cell, i) => (
            <button
              key={i}
              onClick={() => handleClick(i)}
              className={`w-full h-full rounded-2xl flex items-center justify-center text-4xl font-black transition-all border border-white/5 ${
                !cell ? "bg-zinc-800/20 hover:bg-zinc-800/40" : "bg-zinc-800/40 shadow-inner"
              }`}
            >
              <AnimatePresence>
                {cell === "X" && (
                  <motion.span 
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="text-pink-500 drop-shadow-[0_0_10px_rgba(236,72,153,0.8)]"
                  >
                    ✕
                  </motion.span>
                )}
                {cell === "O" && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-violet-500 drop-shadow-[0_0_10px_rgba(139,92,246,0.8)]"
                  >
                    ○
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {!gameStarted && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-50 p-6 text-center">
              <h2 className="text-4xl font-black italic text-white mb-8 tracking-tighter">X vs O</h2>
              <button 
                onClick={() => setGameStarted(true)}
                className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-pink-500 hover:text-white tracking-widest text-lg"
              >
                Start Game
              </button>
            </motion.div>
          )}

          {winner && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center p-6">
                <h2 className={`text-4xl font-black italic mb-2 tracking-tighter ${winner === 'Draw' ? 'text-zinc-400' : 'text-pink-400'}`}>
                    {winner === "Draw" ? "Match Draw" : `${winner} Wins!`}
                </h2>
                <p className="text-zinc-500 mb-8 font-bold tracking-widest text-xs">
                    {winner === "X" ? "You dominated the AI" : winner === "O" ? "The AI outsmarted you" : "A perfect stalemate"}
                </p>
                <button 
                    onClick={resetGame}
                    className="px-8 py-4 bg-pink-500 text-white font-black rounded-2xl transition-all active:scale-95 tracking-widest hover:bg-pink-400 shadow-xl shadow-pink-500/20"
                >
                  Play Again
                </button>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-12 text-zinc-500 text-[10px] font-black tracking-[0.3em] flex flex-col items-center gap-4">
        <div className="flex gap-6">
            <span className={`transition-all duration-500 ${isXNext ? 'opacity-100 text-pink-400 scale-110' : 'opacity-20'}`}>Your Turn</span>
            <span className={`transition-all duration-500 ${!isXNext ? 'opacity-100 text-violet-400 scale-110' : 'opacity-20'}`}>AI Thinking...</span>
        </div>
        <p className="opacity-40">Difficulty: {difficulty}</p>
      </div>
    </div>
  );
}
