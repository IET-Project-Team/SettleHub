import { useEffect, useId, useRef, useState } from 'react';
import '@fontsource-variable/manrope';
import { useTheme } from '../../context/ThemeContext';

const DEFAULT_ASSET_BASE = 'https://automateflows-liquid-media.vercel.app';
const REVEAL_SECONDS = 8;

const FINISHES = [
  { key: 'chrome', name: 'Chrome', glow: '#a5f3fc', ink: '#0369a1', matrix: '' },
  {
    key: 'amber',
    name: 'Amber',
    glow: '#fed7aa',
    ink: '#b45309',
    matrix: '0.05 -0.12 1.07 0 0  0.25 0.84 -0.09 0 0  1.06 0.09 -0.15 0 0  0 0 0 1 0',
  },
  {
    key: 'iris',
    name: 'Iris',
    glow: '#ddd6fe',
    ink: '#5b21b6',
    matrix: '.31 -.28 .97 0 0   .24 .9 -.14 0 0   -.1 0 1.1 0 0   0 0 0 1 0',
  },
];

const durationOf = (el) =>
  Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 2 * REVEAL_SECONDS;
const frameStep = (el) => (el.videoWidth === 1280 ? 1 / 30 : 1 / 60);
const wrapTime = (t, duration) => ((t % duration) + duration) % duration;

export default function LiquidSculpture({
  assetBase = DEFAULT_ASSET_BASE,
  speed = 1,
}) {
  const { theme, accent, setAccent } = useTheme();
  const id = useId().replace(/:/g, '');
  const videoRef = useRef(null);
  const figureRef = useRef(null);
  const timeRef = useRef(0);
  const runningRef = useRef(true);
  const pendingSeekRef = useRef(null);
  const dragRef = useRef(null);

  const [playing, setPlaying] = useState(true);
  const [error, setError] = useState(false);
  const [useCompact, setUseCompact] = useState(false);

  const current = FINISHES.find((f) => f.key === accent) ?? FINISHES[2];
  const isLight = theme === 'light';
  const base = assetBase.replace(/\/+$/, '') + '/';
  const plateName = isLight ? 'porcelain' : 'obsidian';
  const plate = base + plateName;
  const clipPrefix = useCompact ? 'compact/' : '';
  const rate = Math.max(0.1, Math.min(3, speed));

  const sync = () => {
    const el = videoRef.current;
    if (!el) return;
    if (document.hidden || !runningRef.current || dragRef.current?.moved) {
      el.pause();
    } else {
      el.muted = true;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (el.paused) setPlaying(false);
        });
      }
    }
  };

  const run = (shouldRun) => {
    runningRef.current = shouldRun;
    sync();
  };

  const seek = (target) => {
    const el = videoRef.current;
    if (!el) return;
    const duration = durationOf(el);
    timeRef.current = Math.min(duration - frameStep(el), wrapTime(target, duration));
    if (el.seeking || !el.readyState) {
      pendingSeekRef.current = timeRef.current;
    } else {
      pendingSeekRef.current = null;
      el.currentTime = timeRef.current;
    }
  };

  useEffect(() => {
    const net = navigator.connection;
    if (net?.saveData || window.matchMedia('(prefers-reduced-data: reduce)').matches) {
      setUseCompact(true);
    }
  }, []);

  // Always auto-rotate on mount (clicking the sculpture toggles pause/resume)
  useEffect(() => {
    runningRef.current = true;
    sync();
    document.addEventListener('visibilitychange', sync);
    return () => {
      document.removeEventListener('visibilitychange', sync);
      videoRef.current?.pause();
    };
  }, []);

  // Reload and immediately resume playback when switching obsidian <-> porcelain or compact/full
  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = true;
    el.defaultPlaybackRate = rate;
    el.playbackRate = rate;
    if (runningRef.current) {
      sync();
    }
  }, [rate, plate, clipPrefix]);

  const onPointerDown = (e) => {
    const el = videoRef.current;
    if (!el || e.button !== 0 || !e.isPrimary) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      pointer: e.pointerId,
      x: e.clientX,
      time: el.currentTime,
      width: e.currentTarget.clientWidth,
      moved: false,
    };
  };

  const onPointerMove = (e) => {
    const start = dragRef.current;
    if (!start || start.pointer !== e.pointerId || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const dx = e.clientX - start.x;
    if (!start.moved && Math.abs(dx) < 4) return;
    if (!start.moved) {
      start.moved = true;
      videoRef.current?.pause();
    }
    seek(start.time + (durationOf(videoRef.current) * dx) / start.width);
  };

  const onPointerUp = (e) => {
    const start = dragRef.current;
    if (!start || start.pointer !== e.pointerId) return;
    dragRef.current = null;
    if (start.moved) {
      sync();
    } else if (e.type === 'pointerup') {
      run(Boolean(videoRef.current?.paused));
    }
  };

  const onKeyDown = (e) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    run(false);
    const el = videoRef.current;
    if (!el) return;
    seek((el.seeking ? timeRef.current : el.currentTime) + step * (e.shiftKey ? frameStep(el) : 0.2));
  };

  const colorFilter = current.matrix ? `url("#${id}-${current.key}")` : 'none';

  return (
    <div
      className="liq-panel"
      data-palette={theme}
      style={{
        '--liq-gleam': current.glow,
        '--liq-ink': current.ink,
        '--liq-finish': colorFilter,
      }}
    >
      <svg className="liq-sr-only" aria-hidden="true" width="0" height="0">
        <defs>
          {FINISHES.filter((f) => f.matrix).map((f) => (
            <filter key={f.key} id={`${id}-${f.key}`} colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values={f.matrix} />
            </filter>
          ))}
        </defs>
      </svg>

      {/* Centered interactive sculpture stage */}
      <div className="liq-stage" ref={figureRef}>
        <div className="liq-orb-halo" />

        {!error ? (
          <div className="liq-video-wrap">
            <video
              key={`${clipPrefix}${plateName}`}
              ref={videoRef}
              src={`${base}${clipPrefix}${plateName}.mp4`}
              poster={`${plate}-start.webp`}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              disablePictureInPicture
              aria-hidden="true"
              onLoadedMetadata={() => {
                setError(false);
                const el = videoRef.current;
                if (!el) return;
                el.muted = true;
                el.playbackRate = rate;
                if (timeRef.current > 0) seek(timeRef.current);
                if (runningRef.current) sync();
              }}
              onLoadedData={() => {
                if (runningRef.current) sync();
              }}
              onCanPlay={() => {
                if (runningRef.current) sync();
              }}
              onTimeUpdate={() => {
                const el = videoRef.current;
                if (!el || !el.readyState || el.seeking || pendingSeekRef.current !== null) return;
                timeRef.current = el.currentTime;
                const phase = 0.5 - 0.5 * Math.cos((2 * Math.PI * el.currentTime) / REVEAL_SECONDS);
                const opening = Math.max(0, Math.min(1, (phase - 0.064) / 0.701));
                figureRef.current?.style.setProperty('--aperture', String(opening * opening * (3 - 2 * opening)));
              }}
              onSeeked={() => {
                if (pendingSeekRef.current !== null) seek(pendingSeekRef.current);
              }}
              onPause={() => setPlaying(false)}
              onPlaying={() => setPlaying(true)}
              onEmptied={() => setPlaying(false)}
              onError={() => {
                if (useCompact) {
                  setUseCompact(false);
                } else {
                  setError(true);
                  setPlaying(false);
                }
              }}
            />
          </div>
        ) : (
          <div className="liq-fallback-orb" aria-hidden="true">
            <div className="liq-fallback-ring" />
            <div className="liq-fallback-core" />
          </div>
        )}

        <button
          type="button"
          className="liq-scrub-hit"
          aria-label={playing ? 'Pause 3D sculpture' : 'Resume 3D sculpture'}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onLostPointerCapture={onPointerUp}
          onKeyDown={onKeyDown}
          onClick={(e) => {
            if (e.detail === 0) run(Boolean(videoRef.current?.paused));
          }}
        />
      </div>

      {/* Minimal finish selector synced to whole page */}
      <div className="liq-panel-bottom">
        <div className="liq-finish-bar" role="group" aria-label="Sculpture metal finish">
          {FINISHES.map((f) => (
            <button
              key={f.key}
              type="button"
              className="liq-swatch"
              data-finish={f.key}
              aria-label={f.name}
              aria-pressed={f.key === current.key}
              onClick={() => {
                setAccent(f.key);
                run(true);
              }}
            >
              <span />
            </button>
          ))}
          <span className="liq-finish-text">{current.name}</span>
        </div>
      </div>
    </div>
  );
}
