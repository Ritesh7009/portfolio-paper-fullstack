import { motion, useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ARCADE_GAMES, type ArcadeGame } from '../data/content';
import {
  ArcadeSession,
  GAME_META,
  type Dir,
  type HudState,
  type InputState,
  type Mode,
} from '../games/arcade';
import {
  clearGameScores,
  getGameLocalState,
  recordHighScore,
  saveLocalScore,
  type GameLocalState,
} from '../games/localScores';
import { confettiBurst } from '../lib/api';
import { useGameAudio } from './useGameAudio';

const KEY_TO_DIR: Record<string, Dir> = {
  arrowup: 'up',
  w: 'up',
  arrowdown: 'down',
  s: 'down',
  arrowleft: 'left',
  a: 'left',
  arrowright: 'right',
  d: 'right',
};

function makeInput(): InputState {
  return {
    keys: new Set<Dir>(),
    pointerX: null,
    pointerY: null,
    snakeQueue: [],
    lastInputAt: performance.now(),
  };
}

export default function PaperArcade({ onClose }: { onClose: () => void }) {
  const reduce = useReducedMotion();
  const courtRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<InputState>(makeInput());
  const sessionRef = useRef<ArcadeSession | null>(null);
  const swipeStartRef = useRef<{ x: number; y: number } | null>(null);
  const gameRef = useRef<ArcadeGame>('pong');
  const modeRef = useRef<Mode>('demo');

  const [game, setGame] = useState<ArcadeGame>('pong');
  const [mode, setMode] = useState<Mode>('demo');
  const [paused, setPaused] = useState(false);
  const [hud, setHud] = useState<HudState>({ primary: 0, secondary: 0 });
  const [gameOver, setGameOver] = useState<{ won: boolean; score: number } | null>(null);
  const [localState, setLocalState] = useState<GameLocalState>(() => getGameLocalState('pong'));
  const [isNewBest, setIsNewBest] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [submitMsg, setSubmitMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const { soundOn, toggleSound, beep, suspendAudio } = useGameAudio();

  const meta = GAME_META[game];

  useEffect(() => {
    gameRef.current = game;
  }, [game]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  const syncLocal = useCallback((g: ArcadeGame) => {
    setLocalState(getGameLocalState(g));
    setConfirmClear(false);
  }, []);

  useEffect(() => {
    syncLocal(game);
  }, [game, syncLocal]);

  const startGame = useCallback((nextGame?: ArcadeGame) => {
    const targetGame = nextGame ?? gameRef.current;
    gameRef.current = targetGame;
    modeRef.current = 'match';
    setGame(targetGame);
    setGameOver(null);
    setIsNewBest(false);
    setSubmitMsg(null);
    setConfirmClear(false);
    setPaused(false);
    inputRef.current = makeInput();
    sessionRef.current?.resetGame(targetGame, 'match', inputRef.current);
    setMode('match');
  }, []);

  const selectTab = useCallback((nextGame: ArcadeGame) => {
    gameRef.current = nextGame;
    modeRef.current = 'demo';
    setGame(nextGame);
    setGameOver(null);
    setIsNewBest(false);
    setSubmitMsg(null);
    setConfirmClear(false);
    setPaused(false);
    inputRef.current = makeInput();
    sessionRef.current?.resetGame(nextGame, 'demo', inputRef.current);
    setMode('demo');
  }, []);

  const togglePause = useCallback(() => {
    if (modeRef.current !== 'match') return;
    setPaused((prev) => {
      const next = !prev;
      if (!next) {
        inputRef.current.lastInputAt = performance.now();
      } else {
        inputRef.current.keys.clear();
      }
      return next;
    });
  }, []);

  // Initialize ArcadeSession once on mount, clean up on unmount.
  useEffect(() => {
    const session = new ArcadeSession(
      {
        onHud: (nextHud) => {
          setHud(nextHud);
          if (modeRef.current === 'match' && nextHud.primary > 0) {
            const res = recordHighScore(gameRef.current, nextHud.primary);
            if (res.isNewBest) {
              setIsNewBest(true);
              setLocalState((prev) => ({ ...prev, highScore: res.highScore }));
            }
          }
        },
        onMode: (nextMode) => {
          modeRef.current = nextMode;
          setMode(nextMode);
        },
        onOver: (won, finalScore) => {
          setGameOver({ won, score: finalScore });
          const res = recordHighScore(gameRef.current, finalScore);
          if (res.isNewBest && finalScore > 0) {
            setIsNewBest(true);
          }
          setLocalState(getGameLocalState(gameRef.current));
          if (won || finalScore > 0) {
            confettiBurst();
          }
        },
        onCycleTag: () => {},
        beep,
      },
      () => Boolean(reduce),
    );
    session.resetGame('pong', 'demo', inputRef.current);
    sessionRef.current = session;
    return () => {
      sessionRef.current = null;
      suspendAudio();
    };
  }, [beep, reduce, suspendAudio]);

  // Focus trap, keyboard controls, and body scroll lock.
  useEffect(() => {
    const prevFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);

      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), input:not([disabled]), a[href]',
        );
        if (focusables.length > 0) {
          const first = focusables[0];
          const last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last?.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first?.focus();
          }
        }
        return;
      }

      if (isTyping) return;
      const dir = KEY_TO_DIR[e.key.toLowerCase()];
      if (dir) {
        e.preventDefault();
        const input = inputRef.current;
        input.keys.add(dir);
        input.lastInputAt = performance.now();
        if (input.snakeQueue.length < 3) {
          input.snakeQueue.push(dir);
        }
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (modeRef.current === 'match') {
          togglePause();
        } else {
          startGame();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const dir = KEY_TO_DIR[e.key.toLowerCase()];
      if (dir) inputRef.current.keys.delete(dir);
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('keyup', onKeyUp);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('keyup', onKeyUp);
      document.body.style.overflow = '';
      suspendAudio();
      prevFocused?.focus?.();
    };
  }, [onClose, startGame, suspendAudio, togglePause]);

  // DPI-aware canvas loop — stops immediately on close, pause, tab hidden, or game over.
  useEffect(() => {
    const court = courtRef.current;
    const canvas = canvasRef.current;
    const session = sessionRef.current;
    if (!court || !canvas || !session) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const rect = court.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      session.setSize(rect.width, rect.height);
      session.draw(ctx);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(court);

    let raf = 0;
    let last = performance.now();
    let disposed = false;

    const tick = (now: number) => {
      raf = 0;
      if (disposed || paused || mode === 'over' || document.hidden) return;
      const dt = Math.min(0.033, Math.max(0, (now - last) / 1000));
      last = now;
      session.step(dt, now, inputRef.current);
      session.draw(ctx);
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      if (disposed) return;
      if (paused || mode === 'over' || document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        session.draw(ctx);
      } else if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', sync);
      ro.disconnect();
    };
  }, [paused, mode, game]);

  const queueSnakeDir = (dir: Dir) => {
    const input = inputRef.current;
    input.lastInputAt = performance.now();
    if (input.snakeQueue.length < 3) {
      input.snakeQueue.push(dir);
    }
  };

  const holdDirStart = (dir: Dir) => {
    const input = inputRef.current;
    input.pointerX = null;
    input.pointerY = null;
    input.keys.add(dir);
    input.lastInputAt = performance.now();
  };

  const holdDirEnd = (dir: Dir) => {
    inputRef.current.keys.delete(dir);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    inputRef.current.pointerX = e.clientX - rect.left;
    inputRef.current.pointerY = e.clientY - rect.top;
    inputRef.current.lastInputAt = performance.now();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    handlePointerMove(e);
    swipeStartRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (game !== 'snake' || !swipeStartRef.current) return;
    const dx = e.clientX - swipeStartRef.current.x;
    const dy = e.clientY - swipeStartRef.current.y;
    swipeStartRef.current = null;
    if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return;
    if (Math.abs(dx) > Math.abs(dy)) queueSnakeDir(dx > 0 ? 'right' : 'left');
    else queueSnakeDir(dy > 0 ? 'down' : 'up');
  };

  const canSubmitScore = gameOver !== null && gameOver.score > 0;

  const onSaveScore = () => {
    if (!gameOver) return;
    const result = saveLocalScore(game, playerName, gameOver.score);
    if (!result.saved) {
      setSubmitMsg({ kind: 'err', text: result.error ?? 'Could not save score locally.' });
      return;
    }
    setLocalState(result.state);
    setSubmitMsg({
      kind: 'ok',
      text: `Saved ${gameOver.score} to your browser's local ${meta.label} leaderboard.`,
    });
    setPlayerName('');
    confettiBurst();
  };

  const onClearScores = () => {
    const cleared = clearGameScores(game);
    setLocalState(cleared);
    setIsNewBest(false);
    setConfirmClear(false);
    setSubmitMsg({
      kind: 'ok',
      text: `Cleared saved local scores for ${meta.label}.`,
    });
  };

  const displayedHighScore = Math.max(localState.highScore, mode === 'match' ? hud.primary : 0);

  return (
    <motion.div
      className="pong-backdrop"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        ref={modalRef}
        className="pong-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Paper Arcade"
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 30, scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 220, damping: 24 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeBtnRef} className="sheet-close" onClick={onClose} aria-label="Close Paper Arcade">
          ✕
        </button>

        <p className="sheet-eyebrow">Optional distraction · 04 games · offline local scores</p>
        <h3>Paper Arcade</h3>

        {/* Game selection tabs */}
        <div className="arcade-tabs" role="tablist" aria-label="Choose a game">
          {ARCADE_GAMES.map((g) => {
            const m = GAME_META[g];
            const active = game === g;
            return (
              <button
                key={g}
                type="button"
                role="tab"
                aria-selected={active}
                className={`arcade-tab${active ? ' active' : ''}`}
                onClick={() => selectTab(g)}
              >
                <span className="num">{m.num}</span> {m.label}
              </button>
            );
          })}
        </div>

        {/* Live score + local high score HUD */}
        <div className="arcade-hud" aria-live="polite">
          <div className="arcade-stat">
            <span className="arcade-stat-label">
              {game === 'pong' ? 'Match Score' : 'Score'}
            </span>
            <span className="arcade-stat-val">
              {game === 'pong' ? `You ${hud.primary} — ${hud.secondary ?? 0} CPU` : hud.primary}
            </span>
          </div>
          <div className="arcade-stat">
            <span className="arcade-stat-label">High Score (local)</span>
            <span className="arcade-stat-val">
              {displayedHighScore}
              {isNewBest && displayedHighScore > 0 && (
                <span className="arcade-best-badge">New best</span>
              )}
            </span>
          </div>
          {hud.lives !== undefined ? (
            <div className="arcade-stat">
              <span className="arcade-stat-label">Lives</span>
              <span className="arcade-stat-val">{hud.lives}</span>
            </div>
          ) : (
            <div className="arcade-stat">
              <span className="arcade-stat-label">Goal</span>
              <span className="arcade-stat-val">{meta.goalLabel}</span>
            </div>
          )}
        </div>

        {/* Live canvas */}
        <div className="arcade-court-wrap" ref={courtRef}>
          <canvas
            ref={canvasRef}
            className="pong-court"
            onPointerMove={handlePointerMove}
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              inputRef.current.pointerX = null;
              inputRef.current.pointerY = null;
            }}
            aria-label={`${meta.label} canvas. Controls: ${meta.controls}`}
          />
          {mode === 'demo' && (
            <div className="arcade-overlay">
              <p className="arcade-overlay-title">{meta.label}</p>
              <p className="arcade-overlay-label">{meta.controls}</p>
              <button type="button" className="btn btn-red" onClick={() => startGame(game)}>
                Play {meta.label} →
              </button>
            </div>
          )}
          {mode === 'match' && paused && (
            <div className="arcade-overlay">
              <p className="arcade-overlay-title">Paused</p>
              <p className="arcade-overlay-label">Press Space or click Resume to keep playing</p>
              <div className="arcade-overlay-actions">
                <button type="button" className="btn btn-red" onClick={togglePause}>
                  Resume
                </button>
                <button type="button" className="btn" onClick={() => startGame(game)}>
                  Restart
                </button>
              </div>
            </div>
          )}
          {mode === 'over' && gameOver && (
            <div className="arcade-overlay">
              <p className="arcade-overlay-title">
                {game === 'pong' ? (gameOver.won ? 'You won!' : 'CPU won') : 'Run complete'}
              </p>
              <p className="arcade-overlay-label">
                Final Score: {gameOver.score} · High Score: {displayedHighScore}
              </p>
              <button type="button" className="btn btn-red" onClick={() => startGame(game)}>
                Play again →
              </button>
            </div>
          )}
        </div>

        {/* Play, Pause, Restart, and Sound controls */}
        <div className="pong-bar">
          {mode === 'match' ? (
            <button type="button" className="btn btn-red" onClick={togglePause}>
              {paused ? 'Resume' : 'Pause'}
            </button>
          ) : (
            <button type="button" className="btn btn-red" onClick={() => startGame(game)}>
              Play
            </button>
          )}
          <button type="button" className="btn" onClick={() => startGame(game)}>
            Restart
          </button>
          <button
            type="button"
            className={`btn${soundOn ? ' btn-yellow' : ''}`}
            onClick={toggleSound}
            aria-pressed={soundOn}
          >
            Sound: {soundOn ? 'On' : 'Off'}
          </button>
        </div>

        {/* Touch controls for mobile / pointer-free play */}
        <div className="arcade-touch-pad" aria-label="Touch controls">
          {game === 'snake' ? (
            <div className="dpad">
              <button type="button" onClick={() => queueSnakeDir('up')} aria-label="Move up">
                ↑
              </button>
              <div className="dpad-mid">
                <button type="button" onClick={() => queueSnakeDir('left')} aria-label="Move left">
                  ←
                </button>
                <button type="button" onClick={() => queueSnakeDir('down')} aria-label="Move down">
                  ↓
                </button>
                <button type="button" onClick={() => queueSnakeDir('right')} aria-label="Move right">
                  →
                </button>
              </div>
            </div>
          ) : game === 'pong' ? (
            <div className="lr-pad">
              <button
                type="button"
                onPointerDown={() => holdDirStart('up')}
                onPointerUp={() => holdDirEnd('up')}
                onPointerLeave={() => holdDirEnd('up')}
                onPointerCancel={() => holdDirEnd('up')}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') holdDirStart('up');
                }}
                onKeyUp={() => holdDirEnd('up')}
              >
                ↑ Hold Up
              </button>
              <button
                type="button"
                onPointerDown={() => holdDirStart('down')}
                onPointerUp={() => holdDirEnd('down')}
                onPointerLeave={() => holdDirEnd('down')}
                onPointerCancel={() => holdDirEnd('down')}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') holdDirStart('down');
                }}
                onKeyUp={() => holdDirEnd('down')}
              >
                ↓ Hold Down
              </button>
            </div>
          ) : (
            <div className="lr-pad">
              <button
                type="button"
                onPointerDown={() => holdDirStart('left')}
                onPointerUp={() => holdDirEnd('left')}
                onPointerLeave={() => holdDirEnd('left')}
                onPointerCancel={() => holdDirEnd('left')}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') holdDirStart('left');
                }}
                onKeyUp={() => holdDirEnd('left')}
              >
                ← Hold Left
              </button>
              <button
                type="button"
                onPointerDown={() => holdDirStart('right')}
                onPointerUp={() => holdDirEnd('right')}
                onPointerLeave={() => holdDirEnd('right')}
                onPointerCancel={() => holdDirEnd('right')}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') holdDirStart('right');
                }}
                onKeyUp={() => holdDirEnd('right')}
              >
                → Hold Right
              </button>
            </div>
          )}
        </div>

        {/* Always-visible game instructions */}
        <div className="arcade-guide">
          <p className="arcade-guide-row">
            <strong>How to play:</strong> {meta.objective} {meta.scoring}
          </p>
          <p className="arcade-guide-row">
            <strong>Controls:</strong> {meta.controls} · Space to play/pause · Esc to close
          </p>
        </div>

        {/* Save score to browser-local leaderboard */}
        {canSubmitScore && (
          <div className="pong-bar">
            <input
              className="pong-name"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  onSaveScore();
                }
              }}
              placeholder="Your name"
              maxLength={24}
              aria-label="Name for the local leaderboard"
            />
            <button type="button" className="btn btn-yellow" onClick={onSaveScore}>
              {game === 'pong' && gameOver.won ? 'Save win locally' : 'Save score locally'}
            </button>
          </div>
        )}
        {submitMsg && (
          <p className={`form-status ${submitMsg.kind}`} role="status">
            {submitMsg.text}
          </p>
        )}

        {/* Per-game browser-local leaderboard */}
        <div className="leaderboard">
          <div className="lb-head">
            <div>
              <h4>
                {meta.label} leaderboard <span className="lb-source">(local to your browser)</span>
              </h4>
              <p className="lb-note">
                Stored only in this browser&apos;s localStorage — no account or server required.
              </p>
            </div>
            {(localState.entries.length > 0 || localState.highScore > 0) && !confirmClear && (
              <button
                type="button"
                className="lb-clear-btn"
                onClick={() => setConfirmClear(true)}
              >
                Clear local
              </button>
            )}
            {confirmClear && (
              <div className="lb-clear-row">
                <button type="button" className="lb-clear-btn danger" onClick={onClearScores}>
                  Confirm clear
                </button>
                <button type="button" className="lb-clear-btn" onClick={() => setConfirmClear(false)}>
                  Cancel
                </button>
              </div>
            )}
          </div>
          {localState.entries.length === 0 ? (
            <p className="empty">
              No saved {meta.label.toLowerCase()} runs in this browser yet — finish a run to add yours.
            </p>
          ) : (
            <ol>
              {localState.entries.map((s, i) => (
                <li key={`${s.name}-${s.score}-${s.createdAt}-${i}`}>
                  <span>
                    {i + 1}. {s.name}
                  </span>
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
