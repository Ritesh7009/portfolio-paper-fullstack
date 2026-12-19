import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { confettiBurst, loadScores, submitScore, type PongScore } from '../lib/api';

const W = 640;
const H = 400;
const PADDLE_H = 74;
const PADDLE_W = 12;

interface GameState {
  ballX: number; ballY: number; vx: number; vy: number;
  playerY: number; cpuY: number; player: number; cpu: number; running: boolean;
}

const freshState = (): GameState => ({
  ballX: W / 2, ballY: H / 2, vx: 4.6, vy: 2.6,
  playerY: H / 2 - PADDLE_H / 2, cpuY: H / 2 - PADDLE_H / 2,
  player: 0, cpu: 0, running: false,
});

export default function Pong({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef<GameState>(freshState());
  const keysRef = useRef<Set<string>>(new Set());
  const [score, setScore] = useState({ player: 0, cpu: 0 });
  const [playing, setPlaying] = useState(false);
  const [scores, setScores] = useState<PongScore[] | null>(null);
  const [name, setName] = useState('');
  const [submitMsg, setSubmitMsg] = useState('');

  useEffect(() => {
    loadScores().then(setScores).catch(() => setScores([]));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      keysRef.current.add(e.key.toLowerCase());
      if (['arrowup', 'arrowdown', ' '].includes(e.key.toLowerCase())) e.preventDefault();
    };
    const onUp = (e: KeyboardEvent) => keysRef.current.delete(e.key.toLowerCase());
    document.addEventListener('keydown', onKey);
    document.addEventListener('keyup', onUp);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keyup', onUp);
      document.body.style.overflow = '';
    };
  }, [onClose]);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const s = stateRef.current;
    ctx.fillStyle = '#fffdf6';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(22,19,14,0.25)';
    ctx.setLineDash([8, 10]);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(W / 2, 0);
    ctx.lineTo(W / 2, H);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#16130e';
    ctx.font = '800 54px "Bricolage Grotesque", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(s.player), W / 2 - 70, 66);
    ctx.fillStyle = '#e8491d';
    ctx.fillText(String(s.cpu), W / 2 + 70, 66);
    ctx.fillStyle = '#2b4bff';
    ctx.fillRect(18, s.playerY, PADDLE_W, PADDLE_H);
    ctx.strokeStyle = '#16130e';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(18, s.playerY, PADDLE_W, PADDLE_H);
    ctx.fillStyle = '#e8491d';
    ctx.fillRect(W - 18 - PADDLE_W, s.cpuY, PADDLE_W, PADDLE_H);
    ctx.strokeRect(W - 18 - PADDLE_W, s.cpuY, PADDLE_W, PADDLE_H);
    ctx.beginPath();
    ctx.arc(s.ballX, s.ballY, 10, 0, Math.PI * 2);
    ctx.fillStyle = '#ffc531';
    ctx.fill();
    ctx.stroke();
    if (!s.running) {
      ctx.fillStyle = '#16130e';
      ctx.font = '600 15px "IBM Plex Mono", monospace';
      ctx.fillText('PRESS PLAY — MOUSE, TOUCH, W/S OR ↑/↓', W / 2, H - 26);
    }
  }, []);

  useEffect(() => {
    draw();
    let raf = 0;
    const step = () => {
      const s = stateRef.current;
      if (s.running) {
        const keys = keysRef.current;
        if (keys.has('w') || keys.has('arrowup')) s.playerY -= 7;
        if (keys.has('s') || keys.has('arrowdown')) s.playerY += 7;
        s.playerY = Math.max(0, Math.min(H - PADDLE_H, s.playerY));
        const cpuTarget = s.ballY - PADDLE_H / 2;
        s.cpuY += Math.max(-4.4, Math.min(4.4, (cpuTarget - s.cpuY) * 0.09));
        s.cpuY = Math.max(0, Math.min(H - PADDLE_H, s.cpuY));
        s.ballX += s.vx;
        s.ballY += s.vy;
        if (s.ballY < 12 || s.ballY > H - 12) s.vy *= -1;
        const hitPlayer = s.ballX < 18 + PADDLE_W + 10 && s.ballX > 8 && s.ballY > s.playerY - 8 && s.ballY < s.playerY + PADDLE_H + 8 && s.vx < 0;
        const hitCpu = s.ballX > W - 18 - PADDLE_W - 10 && s.ballX < W - 8 && s.ballY > s.cpuY - 8 && s.ballY < s.cpuY + PADDLE_H + 8 && s.vx > 0;
        if (hitPlayer || hitCpu) {
          s.vx = -s.vx * 1.05;
          const paddleY = hitPlayer ? s.playerY : s.cpuY;
          s.vy += ((s.ballY - (paddleY + PADDLE_H / 2)) / PADDLE_H) * 5;
        }
        if (s.ballX < -16 || s.ballX > W + 16) {
          if (s.ballX < -16) s.cpu += 1;
          else s.player += 1;
          setScore({ player: s.player, cpu: s.cpu });
          s.ballX = W / 2;
          s.ballY = H / 2;
          s.vx = (s.ballX < W / 2 ? 1 : -1) * 4.6 * (Math.random() > 0.5 ? 1 : -1);
          s.vy = (Math.random() - 0.5) * 5;
        }
        draw();
      }
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [draw]);

  const pointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const y = ((e.clientY - rect.top) / rect.height) * H;
    stateRef.current.playerY = Math.max(0, Math.min(H - PADDLE_H, y - PADDLE_H / 2));
    if (!stateRef.current.running) draw();
  };

  const togglePlay = () => {
    const s = stateRef.current;
    s.running = !s.running;
    setPlaying(s.running);
    draw();
  };

  const reset = () => {
    stateRef.current = freshState();
    setScore({ player: 0, cpu: 0 });
    setPlaying(false);
    setSubmitMsg('');
    draw();
  };

  const onSubmitScore = async () => {
    const finalScore = stateRef.current.player;
    if (!name.trim()) {
      setSubmitMsg('Enter a name for the leaderboard first.');
      return;
    }
    try {
      const updated = await submitScore(name.trim(), finalScore);
      setScores(updated);
      setSubmitMsg(`Recorded ${finalScore} for ${name.trim()}.`);
      confettiBurst();
    } catch (err) {
      setSubmitMsg(err instanceof Error ? err.message : 'Could not reach the leaderboard API.');
    }
  };

  return (
    <motion.div
      className="pong-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="pong-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Paper arcade Pong"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 60, rotate: -1.5, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 50, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 200, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="sheet-close" onClick={onClose} aria-label="Close Paper arcade">✕</button>
        <h3>Paper arcade</h3>
        <p className="pong-sub">You (blue) vs CPU (red) · first to bragging rights</p>
        <canvas
          ref={canvasRef}
          className="pong-court"
          width={W}
          height={H}
          onPointerMove={pointerMove}
          aria-label="Pong court. Move mouse or finger, or use W and S keys."
        />
        <div className="pong-bar">
          <button type="button" className="btn btn-red" onClick={togglePlay}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" className="btn" onClick={reset}>Reset</button>
          <span className="pong-score" aria-live="polite">
            You {score.player} — {score.cpu} CPU
          </span>
        </div>
        <div className="pong-bar">
          <input
            className="pong-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            maxLength={24}
            aria-label="Name for the leaderboard"
          />
          <button type="button" className="btn btn-yellow" onClick={onSubmitScore}>
            Submit my score
          </button>
          {submitMsg && <span className="pong-score" role="status">{submitMsg}</span>}
        </div>
        <div className="leaderboard">
          <h4>Leaderboard</h4>
          {scores === null ? (
            <p className="empty">Loading scores…</p>
          ) : scores.length === 0 ? (
            <p className="empty">No scores yet — be the first name on the paper.</p>
          ) : (
            <ol>
              {scores.map((s, i) => (
                <li key={`${s.name}-${i}`}>
                  <span>{i + 1}. {s.name}</span>
                  <span>{s.score}</span>
                </li>
              ))}
            </ol>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
