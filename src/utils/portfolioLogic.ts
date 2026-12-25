/**
 * Pure portfolio state machines, video-inspired cyber intro timeline
 * (boot -> matrix -> modal -> portrait -> settled), and shell command helpers.
 */

import {
  BLACK_CARDS,
  HACKER_DISCIPLINES,
  PROFILE,
  SOCIAL_LINKS,
} from '../data/portfolioData';

export type IntroPhase =
  | 'boot'
  | 'matrix'
  | 'modal'
  | 'portrait'
  | 'settled';

export interface IntroTimelineState {
  phase: IntroPhase;
  /** Progress [0, 1] inside the current phase */
  phaseProgress: number;
  /** True once navbar fades in */
  showChrome: boolean;
  /** True when the particle field should coalesce onto Abbos's portrait */
  coalescePortrait: boolean;
  /** True when the particle field should be visible at all */
  showParticles: boolean;
  /** True once PORTFOLIO settles in its hero position */
  titleDropped: boolean;
}

export const INTRO_TIMESTAMPS = {
  BOOT_END: 2350,
  MATRIX_END: 3750,
  MODAL_END: 5050,
  PORTRAIT_END: 6450,
} as const;

export const BOOT_MODULES: readonly string[] = [
  'BIOMETRIC_LENS.SYS',
  'DOT_MATRIX_RENDERER',
  'CENTURION_VAULT.ENC',
  'PORTFOLIO_CORE.BIN',
];

export function getIntroTimelineState(
  elapsedMs: number,
  skipToSettled = false
): IntroTimelineState {
  if (skipToSettled || elapsedMs >= INTRO_TIMESTAMPS.PORTRAIT_END) {
    return {
      phase: 'settled',
      phaseProgress: 1,
      showChrome: true,
      coalescePortrait: true,
      showParticles: true,
      titleDropped: true,
    };
  }

  const t = Math.max(0, elapsedMs);

  if (t < INTRO_TIMESTAMPS.BOOT_END) {
    return {
      phase: 'boot',
      phaseProgress: t / INTRO_TIMESTAMPS.BOOT_END,
      showChrome: false,
      coalescePortrait: false,
      showParticles: false,
      titleDropped: false,
    };
  }

  if (t < INTRO_TIMESTAMPS.MATRIX_END) {
    return {
      phase: 'matrix',
      phaseProgress:
        (t - INTRO_TIMESTAMPS.BOOT_END) /
        (INTRO_TIMESTAMPS.MATRIX_END - INTRO_TIMESTAMPS.BOOT_END),
      showChrome: false,
      coalescePortrait: false,
      showParticles: false,
      titleDropped: false,
    };
  }

  if (t < INTRO_TIMESTAMPS.MODAL_END) {
    return {
      phase: 'modal',
      phaseProgress:
        (t - INTRO_TIMESTAMPS.MATRIX_END) /
        (INTRO_TIMESTAMPS.MODAL_END - INTRO_TIMESTAMPS.MATRIX_END),
      showChrome: false,
      coalescePortrait: false,
      showParticles: true,
      titleDropped: true,
    };
  }

  const p =
    (t - INTRO_TIMESTAMPS.MODAL_END) /
    (INTRO_TIMESTAMPS.PORTRAIT_END - INTRO_TIMESTAMPS.MODAL_END);

  return {
    phase: 'portrait',
    phaseProgress: p,
    showChrome: p > 0.28,
    coalescePortrait: true,
    showParticles: true,
    titleDropped: true,
  };
}

export function runHackerShellCommand(rawCommand: string): string[] {
  const cmd = rawCommand.trim().toLowerCase();

  if (cmd === 'whoami') {
    return [
      `uid=1000(${PROFILE.handle}) gid=0(root) name="${PROFILE.fullName}"`,
      `role: ${PROFILE.roleEn}`,
      `telegram: ${PROFILE.telegramUser} | channel: ${PROFILE.telegramChannel}`,
    ];
  }

  if (cmd === 'skills --all' || cmd === 'ls skills') {
    return HACKER_DISCIPLINES.map(
      (d) => `[${d.index}] ${d.title.padEnd(22, ' ')} :: ${d.clearance}`
    );
  }

  if (cmd === 'cards --vault') {
    return BLACK_CARDS.map(
      (c) => `[VAULT] ${c.network.padEnd(4, ' ')} | ${c.number} | ${c.holder}`
    );
  }

  if (cmd === 'contact --links') {
    return SOCIAL_LINKS.map((s) => `[LINK] ${s.platform}: ${s.handle}`);
  }

  return [
    `unknown command "${rawCommand.trim()}"`,
    'try: whoami | skills --all | cards --vault | contact --links',
  ];
}
