'use client';
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

export type SlideDef = { key: string; theme: 'dark' | 'light'; node: ReactNode; seconds?: number; confetti?: boolean };

const COLORS = ['#FF8C14', '#00961E', '#F2E9E4', '#FFB866', '#00641E'];

// Deterministic pseudo-random so server and client markup always match.
const rnd = (n: number) => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };

function Confetti() {
  return (
    <div className="confetti" aria-hidden="true">
      {Array.from({ length: 36 }, (_, k) => (
        <i
          key={k}
          style={{
            '--x': `${Math.round((rnd(k + 1) - 0.5) * 360)}px`,
            '--y': `${-Math.round(80 + rnd(k + 50) * 220)}px`,
            '--rot': `${Math.round((rnd(k + 90) - 0.5) * 900)}deg`,
            '--d': `${Math.round(rnd(k + 130) * 260)}ms`,
            '--c': COLORS[k % COLORS.length],
          } as CSSProperties}
        />
      ))}
    </div>
  );
}

/** Instagram-style story viewer: progress bars, auto-advance, tap / swipe / arrow-key navigation, pause on hover or press. */
export default function Story({ slides }: { slides: SlideDef[] }) {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState<'none' | 'fwd' | 'back'>('none');
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(false);
  const press = useRef<{ x: number; y: number; t: number } | null>(null);
  const suppressClick = useRef(false);
  const last = slides.length - 1;

  const go = useCallback(
    (n: number) => {
      const t = Math.min(last, Math.max(0, n));
      if (t === i) return;
      setDir(t > i ? 'fwd' : 'back');
      setI(t);
    },
    [i, last],
  );

  useEffect(() => { setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches); }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(i + 1);
      if (e.key === 'ArrowLeft') go(i - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [i, go]);

  const s = slides[i];
  const auto = i < last && !reduce;

  return (
    <div className="story-wrap">
      <div
        className={`story ${s.theme}${paused ? ' paused' : ''}`}
        onPointerEnter={(e) => { if (e.pointerType === 'mouse') setPaused(true); }}
        onPointerLeave={(e) => { if (e.pointerType === 'mouse') setPaused(false); }}
        onPointerDown={(e) => { setPaused(true); press.current = { x: e.clientX, y: e.clientY, t: Date.now() }; suppressClick.current = false; }}
        onPointerUp={(e) => {
          setPaused(e.pointerType === 'mouse');
          const p = press.current;
          press.current = null;
          if (!p) return;
          const dx = e.clientX - p.x, dy = e.clientY - p.y;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { suppressClick.current = true; go(i + (dx < 0 ? 1 : -1)); }
          else if (Date.now() - p.t > 450) suppressClick.current = true; // a long press only pauses, it does not navigate
        }}
        onPointerCancel={() => { setPaused(false); press.current = null; }}
      >
        <div className="bg" aria-hidden="true"><i className="blob a" /><i className="blob b" /><i className="blob c" /></div>
        <div className="bars" aria-hidden="true">
          {slides.map((_, k) => {
            const active = k === i && auto;
            const done = k < i || (k === i && !auto);
            return (
              <div className="bar" key={k}>
                <div
                  key={k === i ? `a${i}` : `n${k}`}
                  className={`fill${done ? ' done' : ''}${active ? ' active' : ''}`}
                  style={active ? { animationDuration: `${s.seconds ?? 8}s` } : undefined}
                  onAnimationEnd={active ? () => go(i + 1) : undefined}
                />
              </div>
            );
          })}
        </div>
        <button className="zone prev" aria-label="Previous slide" tabIndex={-1} onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } go(i - 1); }} />
        <button className="zone next" aria-label="Next slide" tabIndex={-1} onClick={() => { if (suppressClick.current) { suppressClick.current = false; return; } go(i + 1); }} />
        <div className={`slide enter-${dir}`} key={s.key}>{s.node}</div>
        {s.confetti && !reduce && <Confetti key={`c${s.key}`} />}
      </div>
      <div className="controls">
        <button className="ctl" onClick={() => go(i - 1)} disabled={i === 0} aria-label="Previous slide">‹</button>
        <span>{i + 1} / {slides.length}</span>
        <button className="ctl" onClick={() => go(i + 1)} disabled={i === last} aria-label="Next slide">›</button>
      </div>
    </div>
  );
}
