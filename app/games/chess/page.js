"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";

const PIECES = {
  wP: "♙", wR: "♖", wN: "♘", wB: "♗", wQ: "♕", wK: "♔",
  bP: "♟", bR: "♜", bN: "♞", bB: "♝", bQ: "♛", bK: "♚"
};

const PIECE_VALUES = { P: 10, N: 30, B: 30, R: 50, Q: 90, K: 900 };

const createBoard = () => [
  ["bR", "bN", "bB", "bQ", "bK", "bB", "bN", "bR"],
  ["bP", "bP", "bP", "bP", "bP", "bP", "bP", "bP"],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ["wP", "wP", "wP", "wP", "wP", "wP", "wP", "wP"],
  ["wR", "wN", "wB", "wQ", "wK", "wB", "wN", "wR"],
];

export default function ChessGame() {
  const [board, setBoard] = useState(createBoard());
  const [turn, setTurn] = useState("w");
  const [selected, setSelected] = useState(null);
  const [difficulty, setDifficulty] = useState("medium");
  const [gameStatus, setGameStatus] = useState("idle"); // idle, playing, checkmate, stalemate, check
  const [winner, setWinner] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [history, setHistory] = useState([]); // Stores { board, turn, status }

  const getRawMoves = useCallback((b, r, c) => {
    const piece = b[r][c];
    if (!piece) return [];
    const color = piece[0];
    const type = piece[1];
    const moves = [];

    const addMove = (nr, nc) => {
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        if (!b[nr][nc] || b[nr][nc][0] !== color) {
          moves.push({ r: nr, c: nc });
          return !b[nr][nc];
        }
      }
      return false;
    };

    if (type === "P") {
        const dir = color === "w" ? -1 : 1;
        if (r + dir >= 0 && r + dir < 8 && !b[r+dir][c]) {
            moves.push({ r: r+dir, c });
            if ((color === "w" && r === 6) || (color === "b" && r === 1)) {
                if (!b[r + 2*dir][c]) moves.push({ r: r + 2*dir, c });
            }
        }
        for (let dc of [-1, 1]) {
            let nc = c + dc;
            if (r + dir >= 0 && r + dir < 8 && nc >= 0 && nc < 8) {
                if (b[r+dir][nc] && b[r+dir][nc][0] !== color) moves.push({ r: r+dir, c: nc });
            }
        }
    } else if (type === "N") {
        [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]].forEach(([dr, dc]) => addMove(r+dr, c+dc));
    } else if (type === "B" || type === "Q" || type === "R") {
        const dirs = [];
        if (type !== "R") dirs.push([-1,-1], [-1,1], [1,-1], [1,1]);
        if (type !== "B") dirs.push([-1,0], [1,0], [0,-1], [0,1]);
        dirs.forEach(([dr, dc]) => {
            let nr = r + dr, nc = c + dc;
            while (addMove(nr, nc)) { nr += dr; nc += dc; }
        });
    } else if (type === "K") {
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                if (dr !== 0 || dc !== 0) addMove(r+dr, c+dc);
            }
        }
    }
    return moves;
  }, []);

  const isCheck = useCallback((b, color) => {
    let kingPos = null;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] === color + "K") {
          kingPos = { r, c };
          break;
        }
      }
      if (kingPos) break;
    }
    if (!kingPos) return false;

    const opponentColor = color === "w" ? "b" : "w";
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] && b[r][c][0] === opponentColor) {
          if (getRawMoves(b, r, c).some(m => m.r === kingPos.r && m.c === kingPos.c)) return true;
        }
      }
    }
    return false;
  }, [getRawMoves]);

  const getValidMoves = useCallback((b, r, c) => {
    const rawMoves = getRawMoves(b, r, c);
    const color = b[r][c][0];
    return rawMoves.filter(move => {
      const tempBoard = b.map(row => [...row]);
      tempBoard[move.r][move.c] = tempBoard[r][c];
      tempBoard[r][c] = null;
      return !isCheck(tempBoard, color);
    });
  }, [getRawMoves, isCheck]);

  const hasAnyValidMoves = useCallback((b, color) => {
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (b[r][c] && b[r][c][0] === color) {
          if (getValidMoves(b, r, c).length > 0) return true;
        }
      }
    }
    return false;
  }, [getValidMoves]);

  const possibleMoves = useMemo(() => {
    if (selected) return getValidMoves(board, selected.r, selected.c);
    return [];
  }, [selected, board, getValidMoves]);

  const makeMove = useCallback((from, to) => {
    // Save state BEFORE moving to history
    setHistory(prev => [...prev, { board: board.map(row => [...row]), turn, status: gameStatus }]);

    const newBoard = board.map(row => [...row]);
    const piece = newBoard[from.r][from.c];
    
    newBoard[to.r][to.c] = piece;
    newBoard[from.r][from.c] = null;

    if (piece === "wP" && to.r === 0) newBoard[to.r][to.c] = "wQ";
    if (piece === "bP" && to.r === 7) newBoard[to.r][to.c] = "bQ";

    const nextTurn = turn === "w" ? "b" : "w";
    setBoard(newBoard);
    setTurn(nextTurn);
    setSelected(null);

    const inCheck = isCheck(newBoard, nextTurn);
    const hasMove = hasAnyValidMoves(newBoard, nextTurn);

    if (inCheck && !hasMove) {
      setGameStatus("checkmate");
      setWinner(turn === "w" ? "White" : "Black");
    } else if (!inCheck && !hasMove) {
      setGameStatus("stalemate");
    } else if (inCheck) {
      setGameStatus("check");
    } else {
      setGameStatus("playing");
    }
  }, [board, turn, gameStatus, isCheck, hasAnyValidMoves]);

  const undoMove = () => {
    if (history.length < 2 || turn === "b" || isGameOver) return;
    
    // In VS AI, one undo should go back 2 steps (AI move + Player move)
    const prevPlayerState = history[history.length - 2];
    setBoard(prevPlayerState.board);
    setTurn(prevPlayerState.turn);
    setGameStatus(prevPlayerState.status);
    setHistory(prev => prev.slice(0, -2));
    setSelected(null);
  };

  const evaluateBoard = (b) => {
    let score = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const piece = b[r][c];
        if (piece) {
          const val = PIECE_VALUES[piece[1]];
          score += (piece[0] === "w" ? val : -val);
        }
      }
    }
    return score;
  };

  const performAIMove = useCallback(() => {
    const allMoves = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] && board[r][c][0] === "b") {
          getValidMoves(board, r, c).forEach(m => allMoves.push({ from: { r, c }, to: m }));
        }
      }
    }

    if (allMoves.length === 0) return;

    let bestMove = null;
    if (difficulty === "easy") {
      bestMove = allMoves[Math.floor(Math.random() * allMoves.length)];
    } else {
      let bestScore = Infinity;
      allMoves.forEach(move => {
        const tempBoard = board.map(row => [...row]);
        tempBoard[move.to.r][move.to.c] = tempBoard[move.from.r][move.from.c];
        tempBoard[move.from.r][move.from.c] = null;
        let score = evaluateBoard(tempBoard);
        if (score < bestScore) {
          bestScore = score;
          bestMove = move;
        }
      });
    }
    if (bestMove) makeMove(bestMove.from, bestMove.to);
  }, [board, difficulty, getValidMoves, makeMove]);

  useEffect(() => {
    if (turn === "b" && gameStatus !== "checkmate" && gameStatus !== "stalemate" && gameStarted) {
      const timer = setTimeout(performAIMove, 800);
      return () => clearTimeout(timer);
    }
  }, [turn, gameStatus, gameStarted, performAIMove]);

  const startGame = () => {
    setBoard(createBoard());
    setTurn("w");
    setGameStatus("playing");
    setGameStarted(true);
    setWinner(null);
    setSelected(null);
    setHistory([]);
  };

  const onSquareClick = (r, c) => {
    if (gameStatus === "checkmate" || gameStatus === "stalemate" || !gameStarted || turn !== "w") return;

    if (selected) {
      const move = possibleMoves.find(m => m.r === r && m.c === c);
      if (move) {
        makeMove(selected, { r, c });
      } else {
        const piece = board[r][c];
        if (piece && piece[0] === turn) setSelected({ r, c });
        else setSelected(null);
      }
    } else {
      const piece = board[r][c];
      if (piece && piece[0] === turn) setSelected({ r, c });
    }
  };

  const isGameOver = gameStatus === "checkmate" || gameStatus === "stalemate";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-[#0a0a0a] text-white p-4 font-sans uppercase">
      <Link href="/" className="absolute top-8 left-8 text-zinc-400 hover:text-white flex items-center gap-2 transition-colors normal-case">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
        Back to Hub
      </Link>

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center w-full max-w-xl">
        <h1 className="text-5xl font-extrabold mb-2 bg-linear-to-r from-blue-400 to-cyan-500 bg-clip-text text-transparent italic tracking-tighter">
          NEON CHESS
        </h1>
        
        <div className="flex justify-center gap-2 mt-6 mb-8">
            {["easy", "medium", "hard"].map((lvl) => (
                <button
                    key={lvl}
                    onClick={() => setDifficulty(lvl)}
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

        <div className="flex gap-4 justify-center text-sm font-black mb-4">
          <div className={`px-4 py-2 rounded-xl border transition-all ${turn === "w" ? "border-cyan-500 text-cyan-400 bg-cyan-500/10" : "border-zinc-800 text-zinc-600"}`}>
            WHITE&apos;S TURN
          </div>
          <div className={`px-4 py-2 rounded-xl border transition-all ${turn === "b" ? "border-pink-500 text-pink-400 bg-pink-500/10" : "border-zinc-800 text-zinc-600"}`}>
            BLACK&apos;S TURN
          </div>
        </div>

        <AnimatePresence>
            {gameStatus === "check" && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="text-red-500 font-black tracking-widest text-xs mb-4">
                    ⚠️ KING UNDER ATTACK: CHECK ⚠️
                </motion.div>
            )}
        </AnimatePresence>
      </motion.div>

      <div className="relative p-2 bg-zinc-900 rounded-2xl shadow-2xl border-4 border-zinc-800 overflow-hidden box-content">
        <div className="grid grid-cols-8 grid-rows-8 w-[320px] h-[320px] md:w-[480px] md:h-[480px]">
          {board.map((row, r) =>
            row.map((cell, c) => {
              const isDark = (r + c) % 2 === 1;
              const isSelected = selected?.r === r && selected?.c === c;
              const isPossible = possibleMoves.some(m => m.r === r && m.c === c);
              
              return (
                <div 
                  key={`${r}-${c}`}
                  onClick={() => onSquareClick(r, c)}
                  className={`relative flex items-center justify-center cursor-pointer transition-all duration-300
                    ${isDark ? "bg-zinc-800/40" : "bg-zinc-900/40"}
                    ${isSelected ? "bg-cyan-500/30 ring-2 ring-cyan-500 ring-inset" : ""}
                    ${isPossible ? "after:content-[''] after:w-3 after:h-3 after:bg-white/20 after:rounded-full after:absolute" : ""}
                  `}
                >
                  {cell && (
                    <motion.span 
                      layoutId={cell + r + c}
                      className={`text-4xl md:text-5xl select-none transition-all z-10
                        ${cell[0] === "w" ? "text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]" : "text-pink-400 drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]"}
                      `}
                    >
                      {PIECES[cell]}
                    </motion.span>
                  )}
                </div>
              );
            })
          )}
        </div>

        <AnimatePresence>
          {!gameStarted && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center z-50 p-6 text-center">
              <h2 className="text-4xl font-black italic text-white mb-8 tracking-tighter uppercase">Grandmaster Hub</h2>
              <button 
                onClick={startGame}
                className="group relative px-10 py-4 bg-white text-black font-black rounded-2xl transition-all active:scale-95 shadow-2xl hover:bg-cyan-500 hover:text-white uppercase tracking-widest text-lg"
              >
                New Game
              </button>
            </motion.div>
          )}

          {isGameOver && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center z-50 text-center p-6">
                <h2 className={`text-5xl font-black italic mb-2 tracking-tighter uppercase ${gameStatus === 'checkmate' ? 'text-cyan-400' : 'text-zinc-400'}`}>
                    {gameStatus === 'checkmate' ? `${winner} Victory!` : "Stalemate"}
                </h2>
                <p className="text-zinc-500 mb-8 font-bold uppercase tracking-widest text-sm">
                    {gameStatus === 'checkmate' ? "King Checkmated" : "No Legal Moves Possible"}
                </p>
                <button 
                    onClick={startGame}
                    className="px-8 py-4 bg-cyan-500 text-white font-black rounded-2xl transition-all active:scale-95 uppercase tracking-widest hover:bg-cyan-400 shadow-xl shadow-cyan-500/20"
                >
                  Rematch
                </button>
             </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex gap-4 mt-8">
        <button 
            onClick={undoMove}
            disabled={history.length < 2 || turn === "b" || isGameOver}
            className={`px-6 py-3 rounded-2xl font-black text-xs tracking-widest transition-all border
                ${history.length < 2 || turn === "b" || isGameOver
                ? "border-zinc-800 text-zinc-800 cursor-not-allowed"
                : "border-white/20 text-white hover:bg-white hover:text-black hover:border-white active:scale-95 shadow-lg"
                }
            `}
        >
          REVERSE MOVE
        </button>
        <button 
            onClick={startGame}
            className="px-6 py-3 rounded-2xl font-black text-xs tracking-widest transition-all border border-blue-500/50 text-blue-400 hover:bg-blue-600 hover:text-white hover:border-blue-600 active:scale-95 shadow-lg"
        >
          RESTART
        </button>
      </div>

      <div className="mt-8 text-zinc-500 text-[10px] font-black tracking-[0.4em] uppercase text-center max-w-xs leading-relaxed">
        Classic Strategy Reborn. <br />
        <span className="opacity-50">Capture the enemy King. Undo is available after you and the AI have moved.</span>
      </div>
    </div>
  );
}
