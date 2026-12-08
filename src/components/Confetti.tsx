import { useEffect, useRef } from 'react';
import './Confetti.css';

const COLOURS = ['#3c1076', '#7d44a4', '#c39645', '#f2c14e', '#e86a92', '#2fa36b', '#4f8fe0'];
const DURATION = 4200;

/** Whether confetti has already been thrown this session (a sign-in) for this reason. */
function thrown(key: string) {
  try {
    return sessionStorage.getItem(`ool-confetti:${key}`) !== null;
  } catch {
    return false;
  }
}

function markThrown(key: string) {
  try {
    sessionStorage.setItem(`ool-confetti:${key}`, '1');
  } catch {
    /* it may show again; that's fine */
  }
}

/**
 * A burst of confetti over the page, once per sign-in for each `onceKey` (for example
 * a birthday and the date). Skipped for people who ask for less motion.
 */
export function Confetti({ onceKey }: { onceKey: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // Which key this component claimed, so running the effect again (as React does in
  // development) still plays it.
  const claimed = useRef<string | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (claimed.current !== onceKey) {
      if (thrown(onceKey)) return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      markThrown(onceKey);
      claimed.current = onceKey;
    }
    const context = canvas.getContext('2d');
    if (!context) return;
    const scale = window.devicePixelRatio || 1;
    const resize = () => {
      canvas.width = window.innerWidth * scale;
      canvas.height = window.innerHeight * scale;
    };
    resize();
    window.addEventListener('resize', resize);
    const width = () => canvas.width / scale;
    const pieces = Array.from({ length: Math.min(180, Math.round(window.innerWidth / 6)) }, () => ({
      x: Math.random() * width(),
      y: -20 - Math.random() * window.innerHeight * 0.6,
      size: 6 + Math.random() * 6,
      speed: 2.2 + Math.random() * 2.8,
      drift: (Math.random() - 0.5) * 1.6,
      spin: Math.random() * Math.PI,
      spinSpeed: (Math.random() - 0.5) * 0.25,
      colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      round: Math.random() < 0.3,
    }));
    const start = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const elapsed = now - start;
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width(), canvas.height / scale);
      // Fade out over the last second.
      context.globalAlpha = Math.max(0, Math.min(1, (DURATION - elapsed) / 1000));
      for (const piece of pieces) {
        piece.y += piece.speed;
        piece.x += piece.drift + Math.sin(elapsed / 400 + piece.spin) * 0.6;
        piece.spin += piece.spinSpeed;
        context.save();
        context.translate(piece.x, piece.y);
        context.rotate(piece.spin);
        context.fillStyle = piece.colour;
        if (piece.round) {
          context.beginPath();
          context.arc(0, 0, piece.size / 2.6, 0, Math.PI * 2);
          context.fill();
        } else {
          context.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
        }
        context.restore();
      }
      if (elapsed < DURATION) frame = requestAnimationFrame(draw);
      else context.clearRect(0, 0, width(), canvas.height / scale);
    };
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [onceKey]);

  return <canvas ref={canvasRef} className="confetti-canvas" aria-hidden="true" />;
}
