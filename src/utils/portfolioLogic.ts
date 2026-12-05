/**
 * Pure portfolio state machines, dynamic motion-reel intro timeline (without exclamation),
 * and card/command helpers.
 */

import {
  BLACK_CARDS,
  HACKER_DISCIPLINES,
  PROFILE,
  SOCIAL_LINKS,
} from '../data/portfolioData';

export type IntroPhase =
  | 'dot'
  | 'name'
  | 'morph'
  | 'scatter'
  | 'portrait'
  | 'settled';

export interface IntroTimelineState {
  phase: IntroPhase;
  /** Progress [0, 1] inside the current phase */
  phaseProgress: number;
  /** Discrete step index during the ABBOS -> ABDURAZOKOV -> PORTFOLIO morph */
  morphStep: number;
  /** True once navbar fades in */
  showChrome: boolean;
  /** True when the particle field should coalesce onto Abbos's portrait */
  coalescePortrait: boolean;
  /** True when the particle field should be visible at all */
  showParticles: boolean;
  /** True once PORTFOLIO glides down from center to lower hero resting position */
  titleDropped: boolean;
}

export const INTRO_TIMESTAMPS = {
  DOT_END: 480,
  NAME_END: 1480,
  MORPH_END: 2420,
  SCATTER_END: 3150,
  PORTRAIT_END: 4450,
} as const;

export const MORPH_SEQUENCE: readonly string[][] = [
  ['A', 'B', 'B', 'O', 'S'],
  ['A', 'B', 'D', 'U', 'R', 'A', 'Z', 'O', 'K', 'O', 'V'],
  ['P', 'O', 'R', 'T', 'F', 'O', 'L', 'I', 'O'],
];

export function getIntroTimelineState(
  elapsedMs: number,
  skipToSettled = false
): IntroTimelineState {
  if (skipToSettled || elapsedMs >= INTRO_TIMESTAMPS.PORTRAIT_END) {
    return {
      phase: 'settled',
      phaseProgress: 1,
      morphStep: MORPH_SEQUENCE.length - 1,
      showChrome: true,
      coalescePortrait: true,
      showParticles: true,
      titleDropped: true,
    };
  }

  const t = Math.max(0, elapsedMs);

  if (t < INTRO_TIMESTAMPS.DOT_END) {
    return {
      phase: 'dot',
      phaseProgress: t / INTRO_TIMESTAMPS.DOT_END,
      morphStep: 0,
      showChrome: false,
      coalescePortrait: false,
      showParticles: false,
      titleDropped: false,
    };
  }

  if (t < INTRO_TIMESTAMPS.NAME_END) {
    return {
      phase: 'name',
      phaseProgress:
        (t - INTRO_TIMESTAMPS.DOT_END) /
        (INTRO_TIMESTAMPS.NAME_END - INTRO_TIMESTAMPS.DOT_END),
      morphStep: 0,
      showChrome: false,
      coalescePortrait: false,
      showParticles: false,
      titleDropped: false,
    };
  }

  if (t < INTRO_TIMESTAMPS.MORPH_END) {
    const p =
      (t - INTRO_TIMESTAMPS.NAME_END) /
      (INTRO_TIMESTAMPS.MORPH_END - INTRO_TIMESTAMPS.NAME_END);
    const morphStep = p < 0.45 ? 1 : 2;
    return {
      phase: 'morph',
      phaseProgress: p,
      morphStep,
      showChrome: false,
      coalescePortrait: false,
      showParticles: false,
      titleDropped: false,
    };
  }

  if (t < INTRO_TIMESTAMPS.SCATTER_END) {
    const p =
      (t - INTRO_TIMESTAMPS.MORPH_END) /
      (INTRO_TIMESTAMPS.SCATTER_END - INTRO_TIMESTAMPS.MORPH_END);
    return {
      phase: 'scatter',
      phaseProgress: p,
      morphStep: MORPH_SEQUENCE.length - 1,
      showChrome: false,
      coalescePortrait: false,
      showParticles: true,
      titleDropped: true,
    };
  }

  const p =
    (t - INTRO_TIMESTAMPS.SCATTER_END) /
    (INTRO_TIMESTAMPS.PORTRAIT_END - INTRO_TIMESTAMPS.SCATTER_END);

  return {
    phase: 'portrait',
    phaseProgress: p,
    morphStep: MORPH_SEQUENCE.length - 1,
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
