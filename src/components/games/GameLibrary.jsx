import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Award, Check, Clock, LockKeyhole, Play, RotateCcw, Sparkles, X } from "lucide-react";
import { games } from "../../data/games";
import GameRunner from "./GameRunner";

export default function GameLibrary({ motionProps, reduceMotion }) {
  const [activeGame, setActiveGame] = useState(null);
  const [completed, setCompleted] = useState(() => JSON.parse(localStorage.getItem("calmbear-game-completions") || "[]"));
  const [points, setPoints] = useState(() => Number(localStorage.getItem("calmbear-calm-points") || 0));
  const [toast, setToast] = useState("");
  const finishGame = (result) => {
    const game = games.find((item) => item.id === result.gameId);
    const nextCompleted = completed.includes(result.gameId) ? completed : [...completed, result.gameId];
    const nextPoints = points + (completed.includes(result.gameId) ? 0 : result.rewardPoints);
    setCompleted(nextCompleted); setPoints(nextPoints); setActiveGame(null);
    localStorage.setItem("calmbear-game-completions", JSON.stringify(nextCompleted));
    localStorage.setItem("calmbear-calm-points", String(nextPoints));
    setToast(`${game?.title || "Game"} complete. +${completed.includes(result.gameId) ? 0 : result.rewardPoints} Calm Points`);
    window.setTimeout(() => setToast(""), 2800);
  };
  return <div className="page page-wide games-page">
    <div className="games-hero"><div><p className="eyebrow">PLAYFUL PAUSES</p><h1>Games for a calmer mind</h1><p>Choose a gentle five-step game. There is no leaderboard and no pressure, only a small moment to focus, notice and reset.</p></div><div className="game-points-card"><Sparkles size={18} /><strong>{points}</strong><span>Calm Points</span></div></div>
    <div className="games-library-head"><div><p className="eyebrow">GAME LIBRARY</p><h2>Pick your next tiny quest</h2></div><span>{completed.length} of {games.length} completed</span></div>
    <div className="games-library-grid">{games.map((game, index) => <motion.button key={game.id} className={`game-library-card ${completed.includes(game.id) ? "is-complete" : ""}`} onClick={() => setActiveGame(game)} {...motionProps} transition={{ ...(motionProps.transition || {}), delay: index * .06 }}><div className="game-card-top"><span className="game-icon">{game.icon}</span>{completed.includes(game.id) ? <span className="game-complete"><Check size={13} /> Complete</span> : <span className="game-duration"><Clock size={13} /> {game.durationMinutes} min</span>}</div><h3>{game.title}</h3><p>{game.description}</p><div className="game-card-meta"><span>{game.difficulty}</span><span>{game.steps} steps</span><ArrowRight size={17} /></div></motion.button>)}</div>
    <div className="games-safety-note"><Award size={18} /><span>Rewards celebrate showing up. Innervelle does not use cash prizes, paid spins or public mental-health rankings.</span></div>
    <AnimatePresence>{activeGame && <GameRunner game={activeGame} onComplete={finishGame} onExit={() => setActiveGame(null)} reducedMotion={reduceMotion} />}</AnimatePresence>
    <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 }}>{toast}</motion.div>}</AnimatePresence>
  </div>;
}
