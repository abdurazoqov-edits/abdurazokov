import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { DottedEarthGlobe } from './DottedEarthGlobe';
import { PROFILE } from '../data/portfolioData';
import {
  BOOT_MODULES,
  INTRO_TIMESTAMPS,
  type IntroPhase,
} from '../utils/portfolioLogic';

interface CyberIntroOverlayProps {
  phase: IntroPhase;
  replayTrigger: number;
}

const BOOT_DURATION_MS = INTRO_TIMESTAMPS.BOOT_END;
const MATRIX_DURATION_MS = INTRO_TIMESTAMPS.MATRIX_END - INTRO_TIMESTAMPS.BOOT_END;
const MODAL_DURATION_MS = INTRO_TIMESTAMPS.MODAL_END - INTRO_TIMESTAMPS.MATRIX_END;

const MATRIX_GLYPHS = '01ABCDEF#$%@*+=-<>[]{}|/\\:;';
const DECODE_WORD = 'ABDURAZOKOV';

const LEFT_TELEMETRY = [
  { key: 'NODE', value: 'UZ-TAS-01' },
  { key: 'TLS', value: '1.3 / AES-256' },
  { key: 'LINK', value: 'ENCRYPTED' },
  { key: 'PING', value: '11ms' },
];

const RIGHT_TELEMETRY = [
  { key: 'CORE', value: 'ONLINE' },
  { key: 'MASK', value: 'BIOMETRIC' },
  { key: 'SCAN', value: 'ACTIVE' },
  { key: 'VER', value: '4.2.0' },
];

function MatrixRainCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let drops: number[] = [];
    const fontSize = 14;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const columns = Math.max(12, Math.floor(width / fontSize));
      drops = Array.from({ length: columns }, () => Math.random() * -28);
    };

    const draw = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / MATRIX_DURATION_MS);

      ctx.fillStyle = 'rgba(3, 5, 10, 0.16)';
      ctx.fillRect(0, 0, width, height);

      ctx.font = `500 ${fontSize}px "JetBrains Mono", ui-monospace, monospace`;

      for (let i = 0; i < drops.length; i++) {
        const char = MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        const isHead = Math.random() > 0.72;
        ctx.fillStyle = isHead
          ? 'rgba(224, 242, 254, 0.95)'
          : 'rgba(56, 189, 248, 0.58)';
        ctx.fillText(char, x, y);

        if (y > height && Math.random() > 0.96) {
          drops[i] = 0;
        }
        drops[i] += 0.95 + (i % 3) * 0.25;
      }

      // Centered decode sweep revealing ABDURAZOKOV
      const revealedCount = Math.floor(progress * (DECODE_WORD.length + 1));
      const decodedText = DECODE_WORD.split('')
        .map((ch, idx) =>
          idx < revealedCount
            ? ch
            : MATRIX_GLYPHS[Math.floor(Math.random() * MATRIX_GLYPHS.length)]
        )
        .join('');

      const centerY = height * 0.5;
      const glowW = Math.min(width * 0.86, 620);
      const bandGrad = ctx.createRadialGradient(
        width * 0.5,
        centerY,
        12,
        width * 0.5,
        centerY,
        glowW * 0.55
      );
      bandGrad.addColorStop(0, 'rgba(3, 5, 10, 0.92)');
      bandGrad.addColorStop(1, 'rgba(3, 5, 10, 0)');
      ctx.fillStyle = bandGrad;
      ctx.fillRect(0, centerY - 90, width, 180);

      const titleSize = Math.max(24, Math.min(62, Math.floor(width * 0.068)));
      ctx.font = `900 ${titleSize}px "Archivo", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#f0f9ff';
      ctx.shadowColor = 'rgba(56, 189, 248, 0.55)';
      ctx.shadowBlur = 18;
      ctx.fillText(decodedText, width * 0.5, centerY);
      ctx.shadowBlur = 0;

      ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillStyle = 'rgba(186, 230, 253, 0.72)';
      ctx.fillText(
        `DECRYPTING IDENTITY // ${Math.round(progress * 100)}%`,
        width * 0.5,
        centerY + titleSize * 0.88
      );
      ctx.textAlign = 'left';

      rafId = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full block"
    />
  );
}

export function CyberIntroOverlay({
  phase,
  replayTrigger,
}: CyberIntroOverlayProps) {
  const [bootPct, setBootPct] = useState(0);
  const [modalPct, setModalPct] = useState(0);

  const hexRows = useMemo(() => {
    const rows: string[] = [];
    for (let r = 0; r < 18; r++) {
      const addr = (0x00401000 + r * 16).toString(16).toUpperCase().padStart(8, '0');
      const bytes = Array.from({ length: 8 }, (_, c) =>
        (((r * 37 + c * 53 + 17) & 0xff).toString(16).toUpperCase().padStart(2, '0'))
      ).join(' ');
      rows.push(`${addr}  ${bytes}`);
    }
    return rows;
  }, []);

  useEffect(() => {
    if (phase !== 'boot') return;
    setBootPct(0);
    const startedAt = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - startedAt) / (BOOT_DURATION_MS * 0.92)) * 100));
      setBootPct(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, replayTrigger]);

  useEffect(() => {
    if (phase !== 'modal') return;
    setModalPct(0);
    const startedAt = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - startedAt) / (MODAL_DURATION_MS * 0.9)) * 100));
      setModalPct(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [phase, replayTrigger]);

  const showOverlay = phase === 'boot' || phase === 'matrix' || phase === 'modal';
  const radius = 104;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - bootPct / 100);
  const completedModules = Math.min(
    BOOT_MODULES.length,
    Math.floor((modalPct / 100) * BOOT_MODULES.length)
  );

  return (
    <AnimatePresence>
      {showOverlay && (
        <motion.div
          key={`cyber-intro-${replayTrigger}`}
          data-testid="cyber-intro-overlay"
          data-intro-phase={phase}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-40 overflow-hidden bg-[#03050a] select-none pointer-events-none"
        >
          <div aria-hidden="true" className="absolute inset-0 cyber-hud-vignette" />
          <div aria-hidden="true" className="absolute inset-0 cyber-scanlines opacity-40" />

          {/* ACT 1: Circular Biometric Avatar Lens + Rotating Dotted Globe */}
          {phase === 'boot' && (
            <motion.div
              key="act-boot"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <DottedEarthGlobe mode="boot" className="opacity-55" />

              {/* Desktop flanking HUD telemetry */}
              <div className="hidden lg:flex flex-col gap-3 absolute left-10 top-1/2 -translate-y-1/2 w-[210px] font-mono text-[10px] text-sky-100/70">
                <p className="text-sky-300 tracking-[0.2em] uppercase border-b border-sky-200/20 pb-1.5">
                  Biometric Link
                </p>
                {LEFT_TELEMETRY.map((row) => (
                  <div key={row.key} className="flex justify-between tabular-nums">
                    <span className="text-sky-300/60">{row.key}</span>
                    <span>{row.value}</span>
                  </div>
                ))}
              </div>

              <div className="hidden lg:flex flex-col gap-3 absolute right-10 top-1/2 -translate-y-1/2 w-[210px] font-mono text-[10px] text-sky-100/70 text-right">
                <p className="text-sky-300 tracking-[0.2em] uppercase border-b border-sky-200/20 pb-1.5">
                  System Status
                </p>
                {RIGHT_TELEMETRY.map((row) => (
                  <div key={row.key} className="flex justify-between tabular-nums">
                    <span className="text-sky-300/60">{row.key}</span>
                    <span>{row.value}</span>
                  </div>
                ))}
              </div>

              {/* Center circular lens */}
              <div className="relative flex flex-col items-center">
                <div className="relative w-[224px] h-[224px] sm:w-[264px] sm:h-[264px] flex items-center justify-center">
                  {/* Outer pulsing radar ring */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full border border-sky-300/25 cyber-ping-ring"
                  />

                  {/* Outer slow spinning dashed ring */}
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-full border border-dashed border-sky-200/45 cyber-spin-slow"
                  />

                  {/* Reverse spinning dotted ring */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-2 rounded-full border border-dotted border-cyan-300/55 cyber-spin-reverse"
                  />

                  {/* Radial SVG progress arc */}
                  <svg
                    viewBox="0 0 240 240"
                    className="absolute inset-0 w-full h-full -rotate-90"
                    aria-hidden="true"
                  >
                    <circle
                      cx="120"
                      cy="120"
                      r={radius}
                      fill="none"
                      stroke="rgba(186,230,253,0.14)"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="120"
                      cy="120"
                      r={radius}
                      fill="none"
                      stroke="rgba(125,211,252,0.92)"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                    />
                  </svg>

                  {/* Circular avatar portrait with hacker lens overlay */}
                  <div className="relative w-[170px] h-[170px] sm:w-[198px] sm:h-[198px] rounded-full overflow-hidden border border-sky-200/60 bg-[#050911] shadow-[0_0_48px_rgba(56,189,248,0.28)]">
                    <img
                      src={PROFILE.avatarSrc}
                      alt={PROFILE.fullName}
                      className="w-full h-full object-cover object-[52%_48%] scale-105 grayscale contrast-125 brightness-95"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-sky-950/60 via-transparent to-sky-900/20"
                    />
                    {/* Conic radar sweep */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 cyber-radar-sweep"
                      style={{
                        background:
                          'conic-gradient(from 0deg, rgba(125,211,252,0.32) 0deg, transparent 72deg, transparent 360deg)',
                      }}
                    />
                    {/* Vertical laser scanline */}
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-0 h-[2px] bg-sky-200/90 shadow-[0_0_12px_rgba(125,211,252,0.95)] cyber-scan-line"
                    />
                  </div>
                </div>

                {/* Readout below lens */}
                <div className="mt-7 text-center font-mono">
                  <p className="text-[11px] sm:text-xs tracking-[0.26em] uppercase text-sky-200">
                    {PROFILE.fullName}
                  </p>
                  <p className="mt-1.5 text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-sky-300/75 tabular-nums">
                    Initializing Lens // {bootPct}%
                  </p>
                  <div className="mt-3 w-48 sm:w-56 h-[2px] bg-sky-200/15 overflow-hidden mx-auto">
                    <div
                      style={{ width: `${bootPct}%` }}
                      className="h-full bg-sky-300 transition-[width] duration-75"
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ACT 2: Matrix Rain Identity Decode */}
          {phase === 'matrix' && (
            <motion.div
              key="act-matrix"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="absolute inset-0 bg-[#03050a]"
            >
              <MatrixRainCanvas />
            </motion.div>
          )}

          {/* ACT 3: Split Hex Dump + Module Scan Dialog */}
          {phase === 'modal' && (
            <motion.div
              key="act-modal"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="absolute inset-0 flex items-center justify-center bg-[#03050a]/88 backdrop-blur-sm px-4"
            >
              {/* Split hex-dump backdrop columns */}
              <div
                aria-hidden="true"
                className="hidden md:flex justify-between absolute inset-x-8 top-1/2 -translate-y-1/2 font-mono text-[10px] leading-5 text-sky-300/22 pointer-events-none select-none"
              >
                <pre className="whitespace-pre">{hexRows.join('\n')}</pre>
                <pre className="whitespace-pre text-right">
                  {[...hexRows].reverse().join('\n')}
                </pre>
              </div>

              {/* Centered verification modal */}
              <motion.div
                initial={{ scale: 0.94, opacity: 0, y: 12 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.97, opacity: 0 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 w-full max-w-md border border-sky-200/30 bg-[#050912]/95 shadow-[0_24px_80px_rgba(0,0,0,0.85)] p-5 sm:p-6 font-mono"
              >
                <div className="flex items-center justify-between border-b border-sky-200/20 pb-3">
                  <span className="text-[11px] tracking-[0.2em] uppercase text-sky-200">
                    Access Verification
                  </span>
                  <span className="text-[11px] text-sky-300 tabular-nums">
                    {modalPct}%
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 text-[11px]">
                  {BOOT_MODULES.map((mod, idx) => {
                    const done = idx < completedModules || modalPct >= 100;
                    const active = idx === completedModules && modalPct < 100;
                    return (
                      <div
                        key={mod}
                        className="flex items-center justify-between gap-3"
                      >
                        <span
                          className={
                            done
                              ? 'text-sky-100'
                              : active
                                ? 'text-sky-300'
                                : 'text-sky-200/35'
                          }
                        >
                          {mod}
                        </span>
                        <span
                          className={
                            done
                              ? 'text-emerald-400'
                              : active
                                ? 'text-sky-300'
                                : 'text-sky-200/30'
                          }
                        >
                          {done ? 'OK' : active ? 'LOADING' : 'WAIT'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="mt-5">
                  <div className="h-1.5 w-full bg-sky-200/12 overflow-hidden">
                    <div
                      style={{ width: `${modalPct}%` }}
                      className="h-full bg-gradient-to-r from-sky-400 to-cyan-200 transition-[width] duration-75"
                    />
                  </div>
                  <p className="mt-2.5 text-[10px] tracking-[0.16em] uppercase text-sky-200/55">
                    {modalPct >= 100
                      ? 'Clearance Granted — Launching Portfolio'
                      : 'Mounting Secure Runtime Modules'}
                  </p>
                </div>
              </motion.div>
            </motion.div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
