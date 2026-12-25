import { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { DottedEarthGlobe } from './DottedEarthGlobe';
import { CyberIntroOverlay } from './CyberIntroOverlay';
import {
  getIntroTimelineState,
  INTRO_TIMESTAMPS,
  type IntroTimelineState,
} from '../utils/portfolioLogic';
import { PROFILE } from '../data/portfolioData';

interface HeroSectionProps {
  skipIntro: boolean;
  onChromeReady: (ready: boolean) => void;
}

const PORTFOLIO_LETTERS = ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'];

const HUD_SOCKETS = [
  { ip: '192.168.14.92', ms: '12ms' },
  { ip: '10.42.8.114', ms: '8ms' },
  { ip: '172.16.3.208', ms: '19ms' },
  { ip: '45.128.41.7', ms: '24ms' },
  { ip: '10.99.210.4', ms: '11ms' },
];

const HUD_BARS = [
  { label: 'SYS', width: '92%', color: 'bg-sky-300/85' },
  { label: 'SEC', width: '88%', color: 'bg-rose-400/80' },
  { label: 'CPU', width: '74%', color: 'bg-cyan-400/85' },
  { label: 'NET', width: '61%', color: 'bg-blue-400/80' },
];

export function HeroSection({ skipIntro, onChromeReady }: HeroSectionProps) {
  const [timeline, setTimeline] = useState<IntroTimelineState>(() =>
    getIntroTimelineState(0, skipIntro)
  );

  const trafficBars = useMemo(
    () => [38, 64, 52, 86, 48, 92, 42, 74, 60, 88, 56, 79, 44, 68],
    []
  );

  useEffect(() => {
    if (skipIntro) {
      const settled = getIntroTimelineState(INTRO_TIMESTAMPS.PORTRAIT_END, true);
      setTimeline(settled);
      onChromeReady(true);
      return;
    }

    onChromeReady(false);
    setTimeline(getIntroTimelineState(0, false));

    const checkpoints: number[] = [
      INTRO_TIMESTAMPS.BOOT_END,
      INTRO_TIMESTAMPS.MATRIX_END,
      INTRO_TIMESTAMPS.MODAL_END,
      Math.round(
        INTRO_TIMESTAMPS.MODAL_END +
          (INTRO_TIMESTAMPS.PORTRAIT_END - INTRO_TIMESTAMPS.MODAL_END) * 0.28
      ),
      INTRO_TIMESTAMPS.PORTRAIT_END,
    ];

    const timers = checkpoints.map((ms) =>
      window.setTimeout(() => {
        const next = getIntroTimelineState(ms + 5, false);
        setTimeline(next);
        if (next.showChrome) {
          onChromeReady(true);
        }
      }, ms)
    );

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
    };
  }, [skipIntro, onChromeReady]);

  const isSettledView =
    timeline.phase === 'portrait' || timeline.phase === 'settled';

  return (
    <section
      id="home"
      data-testid="hero-section"
      data-phase={timeline.phase}
      className="relative w-full min-h-[100svh] h-[100svh] overflow-hidden bg-[#03050a] flex flex-col items-center justify-center select-none"
    >
      {/* Video-matched dark midnight-navy cyber spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 cyber-hud-vignette pointer-events-none"
      />

      {/* Delicate scanline atmosphere */}
      <div
        aria-hidden="true"
        className="absolute inset-0 cyber-scanlines opacity-35 pointer-events-none"
      />

      {/* Live continuously rotating 3D dotted Earth globe matching k_a1780ebf.mp4 */}
      <DottedEarthGlobe mode="hero" />

      {/* Desktop flanking tactical HUD telemetry mirroring the reference video */}
      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:flex flex-col gap-6 absolute left-8 top-[46%] -translate-y-1/2 w-[210px] z-10 font-mono text-[10px] transition-opacity duration-700 ${
          isSettledView ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="border-l border-sky-200/18 pl-3 space-y-1 text-sky-100/65">
          <p className="text-sky-300/80 tracking-[0.16em] uppercase pb-1">
            active nodes
          </p>
          {HUD_SOCKETS.map((row) => (
            <div key={row.ip} className="flex justify-between tabular-nums">
              <span>{row.ip}</span>
              <span className="text-sky-300/55">{row.ms}</span>
            </div>
          ))}
        </div>

        <div className="border-l border-sky-200/18 pl-3 space-y-2">
          <p className="text-sky-300/80 tracking-[0.16em] uppercase">
            core telemetry
          </p>
          {HUD_BARS.map((bar) => (
            <div key={bar.label} className="space-y-1">
              <div className="flex justify-between text-[9px] text-sky-100/55">
                <span>{bar.label}</span>
                <span>{bar.width}</span>
              </div>
              <div className="h-1.5 w-full bg-sky-200/10 overflow-hidden">
                <div style={{ width: bar.width }} className={`h-full ${bar.color}`} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        aria-hidden="true"
        className={`pointer-events-none hidden lg:flex flex-col gap-6 absolute right-8 top-[46%] -translate-y-1/2 w-[210px] z-10 font-mono text-[10px] transition-opacity duration-700 ${
          isSettledView ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="border-r border-sky-200/18 pr-3">
          <p className="text-right text-sky-300/80 tracking-[0.16em] uppercase mb-2">
            signal wave
          </p>
          <svg viewBox="0 0 200 50" className="w-full h-12 overflow-visible">
            <polyline
              fill="none"
              stroke="rgba(186,230,253,0.72)"
              strokeWidth="1.2"
              points="0,30 16,24 28,38 42,12 58,34 74,18 90,36 106,10 122,34 140,20 156,30 174,8 190,26 200,20"
            />
            <polyline
              fill="none"
              stroke="rgba(56,189,248,0.4)"
              strokeWidth="1"
              points="0,40 20,34 38,44 56,26 76,38 96,28 116,42 138,24 158,36 180,30 200,32"
            />
          </svg>
        </div>

        <div className="border-r border-sky-200/18 pr-3">
          <p className="text-right text-sky-300/80 tracking-[0.16em] uppercase mb-2">
            traffic flow
          </p>
          <div className="h-12 flex items-end justify-end gap-1.5">
            {trafficBars.map((h, i) => (
              <div
                key={i}
                style={{
                  height: `${h}%`,
                  animation: `cyberPulseBar ${0.75 + (i % 4) * 0.22}s ease-in-out infinite`,
                  animationDelay: `${i * 55}ms`,
                }}
                className="w-1.5 bg-sky-200/70 origin-bottom"
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 pr-3">
          <div className="text-right">
            <p className="text-sky-300/80 tracking-[0.14em] uppercase">radar</p>
            <p className="text-sky-100/65 tabular-nums">UZ // LIVE</p>
          </div>
          <div className="relative w-11 h-11 rounded-full border border-sky-200/35 overflow-hidden">
            <div className="absolute inset-2 rounded-full border border-sky-200/20" />
            <div
              className="absolute inset-0 cyber-radar-sweep"
              style={{
                background:
                  'conic-gradient(from 0deg, rgba(186,230,253,0.48) 0deg, transparent 82deg, transparent 360deg)',
              }}
            />
          </div>
        </div>
      </div>

      {/* Subtle bottom dark scrim preserving clean legibility under PORTFOLIO */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[24vh] bg-gradient-to-t from-[#050507] via-[#050507]/55 to-transparent"
      />

      {/* Video-inspired 3-act hacker intro overlay (boot circular lens -> matrix -> modal) */}
      {!skipIntro && (
        <CyberIntroOverlay
          phase={timeline.phase}
          replayTrigger={0}
        />
      )}

      {/* Main PORTFOLIO wordmark with Cybersecurity + seamless Humo emblem (no Replay, no Full-Stack & Motion) */}
      {isSettledView && (
        <motion.div
          initial={skipIntro ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: '23vh' }}
          transition={{
            duration: skipIntro ? 0 : 0.72,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative z-20 w-full max-w-[1160px] px-4 sm:px-8 flex flex-col items-center pointer-events-none"
        >
          <div className="relative w-fit max-w-full flex flex-col items-stretch">
            <h1
              aria-label="Portfolio"
              className="font-display font-black uppercase tracking-[-0.032em] leading-[0.88] text-center whitespace-nowrap text-[clamp(2.45rem,10vw,8.4rem)]"
            >
              {PORTFOLIO_LETTERS.map((char, index) => (
                <span key={index} className="inline-block chrome-text">
                  {char}
                </span>
              ))}
            </h1>

            <div className="mt-3 sm:mt-4 flex flex-wrap items-center justify-between gap-4 px-1 pointer-events-auto">
              <div className="flex items-center gap-2.5">
                <span className="text-sm sm:text-lg md:text-[1.22rem] tracking-[-0.01em] text-zinc-100 font-semibold">
                  Cybersecurity
                </span>
                <img
                  src={PROFILE.emblemSrc}
                  alt="Humo emblem"
                  className="w-7 h-7 sm:w-9 sm:h-9 object-contain mix-blend-screen opacity-90 drop-shadow-[0_0_12px_rgba(186,230,253,0.28)]"
                />
              </div>

              <a
                href="#skills"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1.5"
              >
                <ChevronDown className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                <span>Skills</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
