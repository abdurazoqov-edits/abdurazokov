import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isSkyColor,
  isGreenScreenColor,
  computeEdgeFade,
  segmentPortraitSubject,
  buildPortraitParticles,
} from './portraitSegmentation';
import {
  getIntroTimelineState,
  runHackerShellCommand,
  INTRO_TIMESTAMPS,
} from './portfolioLogic';
import {
  BLACK_CARDS,
  HACKER_DISCIPLINES,
  SOCIAL_LINKS,
} from '../data/portfolioData';

test('isGreenScreenColor removes studio green screen while preserving skin, white shirt, and dark suit', () => {
  assert.equal(isGreenScreenColor(85, 224, 92), true);
  assert.equal(isGreenScreenColor(70, 150, 74), true);
  assert.equal(isGreenScreenColor(186, 134, 108), false);
  assert.equal(isGreenScreenColor(242, 243, 245), false);
  assert.equal(isGreenScreenColor(32, 34, 38), false);
});

test('computeEdgeFade preserves head/center while softly dissolving cropped left, right, and bottom edges', () => {
  assert.equal(computeEdgeFade(0.5, 0.35, true, true, true), 1);
  assert.equal(computeEdgeFade(0.5, 0.65, true, true, true), 1);
  assert.equal(computeEdgeFade(0, 0.85, true, true, true), 0);
  assert.equal(computeEdgeFade(1, 0.85, true, true, true), 0);
  assert.equal(computeEdgeFade(0.5, 1, true, true, true), 0);
  assert.ok(computeEdgeFade(0.12, 0.82, true, true, true) < 0.7);
});

test('isSkyColor distinguishes blue and overexposed horizon sky from warm skin and dark jacket', () => {
  assert.equal(isSkyColor(145, 185, 232), true);
  assert.equal(isSkyColor(252, 253, 255), true);
  assert.equal(isSkyColor(186, 134, 108), false);
  assert.equal(isSkyColor(68, 70, 62), false);
  assert.equal(isSkyColor(175, 174, 172), false);
});

test('segmentPortraitSubject removes sky, horizon, foliage, and clutter while preserving centered subject', () => {
  const width = 44;
  const height = 44;
  const rgba = new Uint8ClampedArray(width * height * 4);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const isHorizon = y > 24;
      rgba[idx] = isHorizon ? 250 : 140;
      rgba[idx + 1] = isHorizon ? 252 : 182;
      rgba[idx + 2] = isHorizon ? 255 : 230;
      rgba[idx + 3] = 255;
    }
  }

  for (let y = 11; y < 44; y++) {
    for (let x = 16; x < 28; x++) {
      const idx = (y * width + x) * 4;
      const isHead = y < 27;
      const isWhiteShirt = !isHead && x >= 19 && x <= 25;
      rgba[idx] = isHead ? 185 : isWhiteShirt ? 244 : 38;
      rgba[idx + 1] = isHead ? 132 : isWhiteShirt ? 244 : 39;
      rgba[idx + 2] = isHead ? 105 : isWhiteShirt ? 246 : 42;
      rgba[idx + 3] = 255;
    }
  }

  for (let y = 1; y < 8; y++) {
    for (let x = 1; x < 10; x++) {
      const idx = (y * width + x) * 4;
      rgba[idx] = 110;
      rgba[idx + 1] = 140;
      rgba[idx + 2] = 62;
      rgba[idx + 3] = 255;
    }
  }

  const result = segmentPortraitSubject(rgba, width, height);
  assert.equal(result.mask[4 * width + 5], 0);
  assert.equal(result.mask[36 * width + 38], 0);
  assert.equal(result.mask[16 * width + 22], 1);
  assert.equal(result.mask[34 * width + 22], 1);
  assert.ok(result.bounds.minX >= 16);
  assert.ok(result.bounds.maxX <= 27);
});

test('buildPortraitParticles creates normalized bounded particles respecting cap', () => {
  const width = 48;
  const height = 48;
  const rgba = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const inSubject = x >= 14 && x <= 34 && y >= 10 && y <= 46;
      rgba[idx] = inSubject ? 170 : 145;
      rgba[idx + 1] = inSubject ? 125 : 185;
      rgba[idx + 2] = inSubject ? 100 : 235;
      rgba[idx + 3] = 255;
    }
  }

  const particles = buildPortraitParticles(rgba, width, height, 300);
  assert.ok(particles.length > 50);
  assert.ok(particles.length <= 300);
  for (const p of particles) {
    assert.ok(p.nx >= 0 && p.nx <= 1);
    assert.ok(p.ny >= 0 && p.ny <= 1);
    assert.ok(p.brightness >= 0.12 && p.brightness <= 1);
  }
});

test('getIntroTimelineState skips exclamation and transitions cleanly from dot to settled', () => {
  assert.equal(getIntroTimelineState(0).phase, 'dot');
  assert.equal(getIntroTimelineState(INTRO_TIMESTAMPS.DOT_END + 50).phase, 'name');
  assert.equal(getIntroTimelineState(INTRO_TIMESTAMPS.NAME_END + 100).phase, 'morph');
  assert.equal(getIntroTimelineState(INTRO_TIMESTAMPS.MORPH_END + 100).phase, 'scatter');
  assert.equal(getIntroTimelineState(INTRO_TIMESTAMPS.SCATTER_END + 100).phase, 'portrait');
  assert.equal(getIntroTimelineState(INTRO_TIMESTAMPS.PORTRAIT_END + 100).phase, 'settled');
});

test('portfolioData contains all 7 English disciplines, 2 exact Black cards, and 6 verified social links', () => {
  assert.equal(HACKER_DISCIPLINES.length, 7);
  assert.deepEqual(
    BLACK_CARDS.map((c) => `${c.number} ${c.holder} ${c.network}`),
    [
      '4916 9903 6031 9245 А.А VISA',
      '9860 0303 3313 6145 А.А HUMO',
    ]
  );
  assert.equal(SOCIAL_LINKS.length, 6);
  assert.ok(SOCIAL_LINKS.some((s) => s.handle === 'samcyber911@gmail.com'));
  assert.ok(SOCIAL_LINKS.some((s) => s.handle === '@incsuz'));
  assert.ok(SOCIAL_LINKS.some((s) => s.handle === '@vsf_lvl'));
  assert.ok(SOCIAL_LINKS.some((s) => s.handle === '@uzs.kr'));
  assert.ok(SOCIAL_LINKS.some((s) => s.url.includes('abbos-abdurazoqov-331080406')));
  assert.ok(SOCIAL_LINKS.some((s) => s.url.includes('@abdurozoqov_edits')));
});

test('runHackerShellCommand returns expected live profile and vault details', () => {
  const whoami = runHackerShellCommand('whoami');
  assert.ok(whoami.some((line) => line.includes('samcyber911')));

  const vault = runHackerShellCommand('cards --vault');
  assert.ok(vault.some((line) => line.includes('4916 9903 6031 9245')));
  assert.ok(vault.some((line) => line.includes('9860 0303 3313 6145')));
});
