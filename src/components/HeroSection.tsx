import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { ParticlePortraitCanvas } from './ParticlePortraitCanvas';
import {
  getIntroTimelineState,
  INTRO_TIMESTAMPS,
  MORPH_SEQUENCE,
  type IntroTimelineState,
} from '../utils/portfolioLogic';
import { PROFILE, SHOWREEL_TAGS } from '../data/portfolioData';

interface HeroSectionProps {
  skipIntro: boolean;
  onChromeReady: (ready: boolean) => void;
}

const NAME_EMERGE = [
  { x: 42, y: -22, rotate: -10 },
  { x: 18, y: 20, rotate: 8 },
  { x: 0, y: -26, rotate: -4 },
  { x: -18, y: 20, rotate: 8 },
  { x: -42, y: -22, rotate: -10 },
];

export function HeroSection({ skipIntro, onChromeReady }: HeroSectionProps) {
  const [replayTrigger, setReplayTrigger] = useState(0);
  const [timeline, setTimeline] = useState<IntroTimelineState>(() =>
    getIntroTimelineState(0, skipIntro)
  );
  const [reelIndex, setReelIndex] = useState(0);

  useEffect(() => {
    if (skipIntro && replayTrigger === 0) {
      const settled = getIntroTimelineState(INTRO_TIMESTAMPS.PORTRAIT_END, true);
      setTimeline(settled);
      onChromeReady(true);
      return;
    }

    onChromeReady(false);
    setTimeline(getIntroTimelineState(0, false));
    setReelIndex(0);

    const checkpoints: number[] = [
      INTRO_TIMESTAMPS.DOT_END,
      INTRO_TIMESTAMPS.NAME_END,
    ];

    const morphDuration =
      INTRO_TIMESTAMPS.MORPH_END - INTRO_TIMESTAMPS.NAME_END;
    checkpoints.push(
      Math.round(INTRO_TIMESTAMPS.NAME_END + morphDuration * 0.45)
    );

    checkpoints.push(
      INTRO_TIMESTAMPS.SCATTER_END,
      Math.round(
        INTRO_TIMESTAMPS.SCATTER_END +
          (INTRO_TIMESTAMPS.PORTRAIT_END - INTRO_TIMESTAMPS.SCATTER_END) * 0.32
      ),
      INTRO_TIMESTAMPS.PORTRAIT_END
    );

    const timers = checkpoints.map((ms) =>
      window.setTimeout(() => {
        const next = getIntroTimelineState(ms + 5, false);
        setTimeline(next);
        if (next.showChrome) {
          onChromeReady(true);
        }
      }, ms)
    );

    const reelInterval = window.setInterval(() => {
      setReelIndex((idx) => (idx + 1) % SHOWREEL_TAGS.length);
    }, 155);

    return () => {
      for (const id of timers) {
        window.clearTimeout(id);
      }
      window.clearInterval(reelInterval);
    };
  }, [skipIntro, replayTrigger, onChromeReady]);

  const handleReplay = () => {
    setReplayTrigger((n) => n + 1);
  };

  const isDotPhase = timeline.phase === 'dot';
  const isNamePhase = timeline.phase === 'name';
  const isMorphPhase = timeline.phase === 'morph';
  const isScatterPhase = timeline.phase === 'scatter';
  const isFinalWordmark =
    isScatterPhase ||
    timeline.phase === 'portrait' ||
    timeline.phase === 'settled';

  // Stage 0: ABBOS, Stage 1: ABDURAZOKOV, Stage 2: PORTFOLIO
  const wordStage = isNamePhase ? 0 : timeline.morphStep;
  const activeLetters = MORPH_SEQUENCE[wordStage] ?? MORPH_SEQUENCE[2];

  const instant = skipIntro && replayTrigger === 0;
  const isReelActive = isDotPhase || isNamePhase || isMorphPhase || isScatterPhase;

  return (
    <section
      id="home"
      data-testid="hero-section"
      data-phase={timeline.phase}
      className="relative w-full min-h-[100svh] h-[100svh] overflow-hidden bg-[#050507] flex flex-col items-center justify-center select-none"
    >
      {/* Subtle studio radial spotlight */}
      <div
        aria-hidden="true"
        className="absolute inset-0 hero-vignette pointer-events-none"
      />

      {/* Interactive particle portrait canvas */}
      <ParticlePortraitCanvas
        imageSrc={PROFILE.portraitSrc}
        showParticles={timeline.showParticles}
        coalescePortrait={timeline.coalescePortrait}
        immediateSettled={instant}
        replayTrigger={replayTrigger}
      />

      {/* Motion-designer optical cinema framing reticles active during intro showreel */}
      <AnimatePresence>
        {!instant && isReelActive && (
          <motion.div
            key={`reel-optics-${replayTrigger}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
          >
            {/* Expanding concentric shockwave rings */}
            <motion.div
              initial={{ scale: 0.15, opacity: 0.85 }}
              animate={{ scale: [0.15, 1.45, 2.3], opacity: [0.85, 0.25, 0] }}
              transition={{ duration: 1.35, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[340px] h-[340px] sm:w-[540px] sm:h-[540px] rounded-full border border-white/25"
            />
            <motion.div
              initial={{ scale: 0.2, opacity: 0.6 }}
              animate={{ scale: [0.2, 1.85], opacity: [0.6, 0] }}
              transition={{ duration: 1.8, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] sm:w-[680px] sm:h-[680px] rounded-full border border-emerald-400/20"
            />

            {/* Precision horizontal velocity wipe line */}
            <motion.div
              initial={{ scaleX: 0, opacity: 0.9 }}
              animate={{ scaleX: [0, 1, 0.2], opacity: [0.9, 0.45, 0] }}
              transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
              className="absolute left-0 right-0 top-1/2 h-px bg-gradient-to-r from-transparent via-white/80 to-transparent origin-center"
            />

            {/* Corner optical aperture crop brackets */}
            <div className="absolute inset-6 sm:inset-12">
              <div className="absolute top-0 left-0 w-5 h-5 border-t border-l border-white/25" />
              <div className="absolute top-0 right-0 w-5 h-5 border-t border-r border-white/25" />
              <div className="absolute bottom-0 left-0 w-5 h-5 border-b border-l border-white/25" />
              <div className="absolute bottom-0 right-0 w-5 h-5 border-b border-r border-white/25" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Subtle bottom dark scrim preserving suit & edge blend */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[20vh] bg-gradient-to-t from-[#050507] via-[#050507]/35 to-transparent"
      />

      {/* Beat 1: Single kinetic ignition orb (no exclamation bar) */}
      <AnimatePresence>
        {isDotPhase && (
          <motion.div
            key={`intro-dot-stage-${replayTrigger}`}
            exit={{ opacity: 0, scale: 1.8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 flex items-center justify-center"
            aria-hidden="true"
          >
            <motion.div
              initial={{ y: -190, scale: 0.45, opacity: 0 }}
              animate={{
                y: 0,
                scale: [0.45, 1.35, 1],
                opacity: 1,
              }}
              transition={{
                duration: 0.42,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-white shadow-[0_0_32px_rgba(255,255,255,0.72)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Beat 2–5: Kinetic Showreel Typography Slam -> Word Morph -> Vortex Settle */}
      {(isNamePhase || isMorphPhase || isFinalWordmark) && (
        <motion.div
          key={`portfolio-stage-${replayTrigger}`}
          initial={false}
          animate={{
            y: timeline.titleDropped ? '20vh' : '0vh',
          }}
          transition={{
            duration: instant ? 0 : 0.7,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="relative z-20 w-full max-w-[1160px] px-4 sm:px-8 flex flex-col items-center pointer-events-none"
        >
          <div className="relative w-fit max-w-full flex flex-col items-stretch">
            {/* High-speed motion discipline strobe bar during Name & Morph phases */}
            <AnimatePresence>
              {(isNamePhase || isMorphPhase) && !instant && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="self-center mb-3 sm:mb-4 flex items-center gap-2.5 sm:gap-3 font-mono text-[10px] sm:text-xs tracking-[0.2em] uppercase text-emerald-300/90"
                >
                  <span className="text-zinc-500">REEL ::</span>
                  <span className="min-w-[160px] text-center text-white font-semibold">
                    {SHOWREEL_TAGS[reelIndex]}
                  </span>
                  <span className="text-zinc-500">:: 60FPS</span>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Keyed per wordStage (0=ABBOS, 1=ABDURAZOKOV, 2=PORTFOLIO) sized cleanly for 390px+ */}
            <h1
              aria-label={isNamePhase ? 'Abbos' : 'Portfolio'}
              className={`font-display font-black uppercase tracking-[-0.032em] leading-[0.88] text-center whitespace-nowrap ${
                wordStage === 1
                  ? 'text-[clamp(1.75rem,7.8vw,6.8rem)]'
                  : 'text-[clamp(2.45rem,10vw,8.4rem)]'
              }`}
            >
              {activeLetters.map((char, index) => {
                const emerge = NAME_EMERGE[index % NAME_EMERGE.length];
                return (
                  <motion.span
                    key={`stage-${wordStage}-idx-${index}`}
                    initial={
                      instant
                        ? false
                        : wordStage === 0
                          ? {
                              x: emerge.x,
                              y: emerge.y,
                              rotate: emerge.rotate,
                              scale: 0.55,
                              opacity: 0,
                            }
                          : {
                              y: index % 2 === 0 ? -18 : 18,
                              scale: 0.84,
                              opacity: 0,
                            }
                    }
                    animate={{
                      x: 0,
                      y: 0,
                      rotate: 0,
                      scale: 1,
                      opacity: 1,
                    }}
                    transition={{
                      duration: instant ? 0 : wordStage === 0 ? 0.36 : 0.26,
                      delay: instant
                        ? 0
                        : wordStage === 0
                          ? index * 0.032
                          : index * 0.015,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className={`inline-block ${wordStage === 0 ? 'chrome-letter px-[0.01em]' : 'chrome-text'}`}
                  >
                    {char}
                  </motion.span>
                );
              })}
            </h1>

            {/* Kinetic horizontal beam beneath ABBOS */}
            {isNamePhase && !instant && (
              <motion.div
                initial={{ scaleX: 0, opacity: 1 }}
                animate={{ scaleX: [0, 1, 0], opacity: [1, 0.9, 0] }}
                transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                className="self-center mt-4 w-44 sm:w-72 h-[2px] bg-gradient-to-r from-transparent via-white to-transparent"
                aria-hidden="true"
              />
            )}

            {/* Subtitle & compact English actions */}
            {!isNamePhase && (
              <motion.div
                initial={false}
                animate={{
                  opacity: isFinalWordmark ? 1 : 0,
                  y: isFinalWordmark ? 0 : 12,
                }}
                transition={{ duration: instant ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="mt-3 sm:mt-4 flex flex-wrap items-center justify-between gap-3 sm:gap-4 px-1 pointer-events-auto"
              >
                <p className="text-xs sm:text-lg md:text-[1.2rem] tracking-[-0.01em] text-zinc-400 font-normal">
                  <span className="text-zinc-100 font-semibold">Cybersecurity</span>{' '}
                  <span className="italic font-light text-zinc-300">
                    · Full-Stack &amp; Motion
                  </span>
                </p>

                <div className="flex items-center gap-4 sm:gap-5">
                  <a
                    href="#skills"
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 py-1.5"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
                    <span>Skills</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleReplay}
                    aria-label="Replay intro animation"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 hover:text-zinc-200 transition-colors whitespace-nowrap shrink-0 py-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Replay</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </section>
  );
}
