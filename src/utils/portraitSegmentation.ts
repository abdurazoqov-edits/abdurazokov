/**
 * Pure portrait segmentation and micro-dot sampling utilities.
 * Extracts the foreground subject (hair, face, ears, raised hand/suit, white shirt,
 * black tie/jacket) cleanly from studio green screens, sky, clouds, and walls,
 * suppresses green-edge spill, and applies an organic curved stardust vignette
 * so cropped shoulders and torso dissolve smoothly into the dark viewport.
 */

export interface ParticleTarget {
  /** Normalized horizontal position [0, 1] inside the portrait bounding box */
  nx: number;
  /** Normalized vertical position [0, 1] inside the portrait bounding box */
  ny: number;
  /** Visual particle diameter in CSS pixels */
  size: number;
  /** Perceived luminance/alpha [0.08, 1.0] */
  brightness: number;
  /** True when the particle sits along a strong facial/collar/lapel contour */
  isEdge: boolean;
}

export interface SegmentationResult {
  width: number;
  height: number;
  /** 1 = foreground subject (person), 0 = background */
  mask: Uint8Array;
  foregroundCount: number;
  bounds: {
    minX: number;
    maxX: number;
    minY: number;
    maxY: number;
  };
}

function clamp01(value: number): number {
  return value < 0 ? 0 : value > 1 ? 1 : value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Computes a smooth, non-rectangular arched fade factor [0, 1] along cropped image
 * borders so shoulders and lower suit torso dissolve organically into the screen.
 */
export function computeEdgeFade(
  nx: number,
  ny: number,
  touchesLeft: boolean,
  touchesRight: boolean,
  touchesBottom: boolean
): number {
  const leftFade = touchesLeft ? smoothstep(0.0, 0.21, nx) : 1;
  const rightFade = touchesRight ? smoothstep(0.0, 0.21, 1 - nx) : 1;
  const bottomFade = touchesBottom
    ? smoothstep(0.0, 0.3, 1 - ny)
    : ny > 0.9
      ? smoothstep(0.0, 0.11, 1 - ny)
      : 1;

  let cornerFade = 1;
  if ((touchesLeft || touchesRight || touchesBottom) && ny > 0.56) {
    const rNorm = Math.hypot((nx - 0.5) / 0.53, (ny - 0.55) / 0.47);
    cornerFade = 1 - smoothstep(0.74, 1.05, rNorm);
  }

  return clamp01(Math.min(leftFade, rightFade, bottomFade) * cornerFade);
}

/**
 * Detects studio chroma green-screen pixels (bright or shaded green backdrop)
 * while strictly protecting warm skin tones, white shirts, and dark suits.
 */
export function isGreenScreenColor(r: number, g: number, b: number): boolean {
  if (g < 88) return false;
  const dom = g - Math.max(r, b);
  if (dom >= 24) return true;
  if (dom >= 19 && g >= 120 && dom / g >= 0.16) return true;
  return false;
}

/**
 * Determines whether an RGB pixel matches sky or bright overexposed horizon.
 * Warm skin tones (R clearly > B) are never sky.
 */
export function isSkyColor(r: number, g: number, b: number): boolean {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;

  // Warm skin tones always have red leading blue significantly
  if (r - b >= 14 && luma < 238) {
    return false;
  }

  // Classic blue sky
  if (b - r >= 12 && b >= g - 5 && luma >= 62) {
    return true;
  }

  // Darkened upper-border sky vignette
  if (b - r >= 8 && b > g && luma >= 42 && luma < 140) {
    return true;
  }

  // Bright hazy sky, overexposed horizon, or bright white glare
  if (luma >= 182 && sat <= 0.2 && r - b <= 10) {
    return true;
  }

  return false;
}

/**
 * Protects the inner white dress shirt collar inside the suit/jacket neck
 * so white collar fabric is never misclassified as bright sky/clouds.
 */
export function isInsideShirtZone(relX: number, relY: number): boolean {
  return relY >= 0.61 && relX >= 0.36 && relX <= 0.64;
}

/**
 * Detects neutral clouds, gray window trim, and pale stucco wall pixels
 * above the shoulder line during border-connected flood fill.
 */
function isCloudOrWallPixel(
  r: number,
  g: number,
  b: number,
  relX: number,
  relY: number
): boolean {
  if (isInsideShirtZone(relX, relY) || relY >= 0.77) {
    return false;
  }

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const sat = max === 0 ? 0 : (max - min) / max;
  const luma = 0.299 * r + 0.587 * g + 0.114 * b;

  if (r - b >= 20) {
    return false;
  }

  return luma >= 106 && sat <= 0.18 && r - b <= 18;
}

/**
 * Detects green/olive foliage and exterior car accents outside the torso.
 */
export function isOutdoorClutterColor(
  r: number,
  g: number,
  b: number,
  relX: number,
  relY: number
): boolean {
  if (isInsideShirtZone(relX, relY)) {
    return false;
  }

  // Green/olive exterior foliage strictly in outer sky/border corners (never across face/ears)
  const inOuterCorner = relY < 0.28 || relX < 0.23 || relX > 0.77;
  if (inOuterCorner && g >= 92 && g - b >= 16 && r - g <= 6) {
    return true;
  }

  if ((relX < 0.2 || relX > 0.86) && relY > 0.7 && r - g >= 32 && r - b >= 35) {
    return true;
  }

  return false;
}

/**
 * Checks whether a pixel lies inside the portrait silhouette corridor:
 * centered head + full hair + ears + full suit/jacket shoulders.
 */
export function isWithinPortraitCorridor(relX: number, relY: number): boolean {
  if (relY < 0.22) {
    return false;
  }

  if (relY < 0.72) {
    const dx = (relX - 0.5) / 0.36;
    const dy = (relY - 0.5) / 0.33;
    return dx * dx + dy * dy <= 1.0;
  }

  const t = Math.min(1, Math.max(0, (relY - 0.72) / 0.13));
  const minAllowedX = 0.24 * (1 - t);
  const maxAllowedX = 1 - 0.24 * (1 - t);
  return relX >= minAllowedX && relX <= maxAllowedX;
}

/**
 * Segments the foreground portrait subject by combining edge-seeded chroma green,
 * sky, cloud, and clutter flood fill with largest connected component retention.
 */
export function segmentPortraitSubject(
  rgba: Uint8ClampedArray,
  width: number,
  height: number
): SegmentationResult {
  const total = width * height;
  const bgVisited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const tryEnqueueBg = (idx: number, allowCloudFill: boolean) => {
    if (bgVisited[idx]) return;
    const o = idx * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];
    const a = rgba[o + 3];
    const x = idx % width;
    const y = (idx - x) / width;
    const relX = x / Math.max(1, width - 1);
    const relY = y / Math.max(1, height - 1);

    const chromaGreen = isGreenScreenColor(r, g, b);
    const skyLike =
      !isInsideShirtZone(relX, relY) &&
      (isSkyColor(r, g, b) ||
        (allowCloudFill && isCloudOrWallPixel(r, g, b, relX, relY)));

    if (
      a < 16 ||
      chromaGreen ||
      skyLike ||
      isOutdoorClutterColor(r, g, b, relX, relY) ||
      !isWithinPortraitCorridor(relX, relY)
    ) {
      bgVisited[idx] = 1;
      queue[tail++] = idx;
    }
  };

  // Seed along top and upper side borders
  for (let x = 0; x < width; x++) {
    tryEnqueueBg(x, true);
  }
  const sideLimit = Math.floor(height * 0.88);
  for (let y = 0; y < sideLimit; y++) {
    tryEnqueueBg(y * width, true);
    tryEnqueueBg(y * width + (width - 1), true);
  }

  // Enforce corridor bounds, clutter, and any strong chroma green pixels
  for (let y = 0; y < height; y++) {
    const relY = y / Math.max(1, height - 1);
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      if (bgVisited[idx]) continue;
      const relX = x / Math.max(1, width - 1);
      const o = idx * 4;
      const r = rgba[o];
      const g = rgba[o + 1];
      const b = rgba[o + 2];

      const pureBackdropGreen = g >= 130 && g - Math.max(r, b) >= 38;
      if (
        pureBackdropGreen ||
        !isWithinPortraitCorridor(relX, relY) ||
        isOutdoorClutterColor(r, g, b, relX, relY)
      ) {
        bgVisited[idx] = 1;
        queue[tail++] = idx;
      }
    }
  }

  while (head < tail) {
    const idx = queue[head++];
    const x = idx % width;
    const y = (idx - x) / width;

    if (x > 0) tryEnqueueBg(idx - 1, true);
    if (x < width - 1) tryEnqueueBg(idx + 1, true);
    if (y > 0) tryEnqueueBg(idx - width, true);
    if (y < height - 1) tryEnqueueBg(idx + width, true);
  }

  const rawFg = new Uint8Array(total);
  for (let i = 0; i < total; i++) {
    if (!bgVisited[i] && rgba[i * 4 + 3] >= 16) {
      rawFg[i] = 1;
    }
  }

  // 1px morphological opening to remove stray anti-aliased edge pixels
  const eroded = new Uint8Array(total);
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      if (
        rawFg[idx] &&
        rawFg[idx - 1] &&
        rawFg[idx + 1] &&
        rawFg[idx - width] &&
        rawFg[idx + width]
      ) {
        eroded[idx] = 1;
      }
    }
  }

  for (let x = 1; x < width - 1; x++) {
    const bottomIdx = (height - 1) * width + x;
    if (rawFg[bottomIdx] && rawFg[bottomIdx - width]) {
      eroded[bottomIdx] = 1;
    }
  }

  const labels = new Int32Array(total);
  const compSizes: number[] = [0];
  let currentLabel = 0;
  let bestLabel = 0;
  let bestSize = 0;

  for (let i = 0; i < total; i++) {
    if (eroded[i] === 0 || labels[i] !== 0) continue;
    currentLabel++;
    let compHead = 0;
    let compTail = 0;
    labels[i] = currentLabel;
    queue[compTail++] = i;

    while (compHead < compTail) {
      const idx = queue[compHead++];
      const x = idx % width;
      const y = (idx - x) / width;

      if (x > 0 && eroded[idx - 1] && labels[idx - 1] === 0) {
        labels[idx - 1] = currentLabel;
        queue[compTail++] = idx - 1;
      }
      if (x < width - 1 && eroded[idx + 1] && labels[idx + 1] === 0) {
        labels[idx + 1] = currentLabel;
        queue[compTail++] = idx + 1;
      }
      if (y > 0 && eroded[idx - width] && labels[idx - width] === 0) {
        labels[idx - width] = currentLabel;
        queue[compTail++] = idx - width;
      }
      if (y < height - 1 && eroded[idx + width] && labels[idx + width] === 0) {
        labels[idx + width] = currentLabel;
        queue[compTail++] = idx + width;
      }
    }

    compSizes[currentLabel] = compTail;
    if (compTail > bestSize) {
      bestSize = compTail;
      bestLabel = currentLabel;
    }
  }

  const minKeepSize = Math.max(24, total * 0.015);
  const keepLabel = new Uint8Array(currentLabel + 1);
  for (let l = 1; l <= currentLabel; l++) {
    if (l === bestLabel || compSizes[l] >= minKeepSize) {
      keepLabel[l] = 1;
    }
  }

  const mask = new Uint8Array(total);
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;
  let foregroundCount = 0;

  if (bestLabel > 0) {
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = y * width + x;
        if (!rawFg[idx]) continue;

        const belongs =
          keepLabel[labels[idx]] === 1 ||
          (x > 0 && keepLabel[labels[idx - 1]] === 1) ||
          (x < width - 1 && keepLabel[labels[idx + 1]] === 1) ||
          (y > 0 && keepLabel[labels[idx - width]] === 1) ||
          (y < height - 1 && keepLabel[labels[idx + width]] === 1);

        if (belongs) {
          mask[idx] = 1;
          foregroundCount++;
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }

  if (foregroundCount < total * 0.04) {
    minX = 0;
    maxX = width - 1;
    minY = 0;
    maxY = height - 1;
    foregroundCount = 0;
    for (let i = 0; i < total; i++) {
      if (rgba[i * 4 + 3] >= 16) {
        mask[i] = 1;
        foregroundCount++;
      }
    }
  }

  return {
    width,
    height,
    mask,
    foregroundCount,
    bounds: { minX, maxX, minY, maxY },
  };
}

function createSeededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Converts an RGBA portrait buffer into a dense, ultra-fine spherical particle cloud
 * preserving 1:1 photographic shading across hair, facial features, white collar,
 * black tie, and suit lapels while dissolving cropped edges smoothly into the screen.
 */
export function buildPortraitParticles(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  maxParticles = 11500
): ParticleTarget[] {
  const seg = segmentPortraitSubject(rgba, width, height);
  const { mask, bounds } = seg;
  const total = width * height;

  const luma = new Float32Array(total);
  const hist = new Uint32Array(256);

  for (let i = 0; i < total; i++) {
    const o = i * 4;
    const r = rgba[o];
    const g = rgba[o + 1];
    const b = rgba[o + 2];

    // Despill green fringe along hair/lapel boundaries before luminance mapping
    const cleanG = g > Math.max(r, b) ? Math.min(g, Math.max(r, b)) : g;
    const lum = 0.299 * r + 0.587 * cleanG + 0.114 * b;

    luma[i] = lum;
    if (mask[i]) {
      hist[Math.min(255, Math.max(0, Math.round(lum)))]++;
    }
  }

  const fgTotal = Math.max(1, seg.foregroundCount);
  let pLow = 16;
  let pHigh = 235;
  let acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= fgTotal * 0.04) {
      pLow = v;
      break;
    }
  }
  acc = 0;
  for (let v = 0; v < 256; v++) {
    acc += hist[v];
    if (acc >= fgTotal * 0.97) {
      pHigh = Math.max(pLow + 32, v);
      break;
    }
  }

  const spanX = Math.max(1, bounds.maxX - bounds.minX);
  const spanY = Math.max(1, bounds.maxY - bounds.minY);
  const touchesLeft = bounds.minX <= 3;
  const touchesRight = bounds.maxX >= width - 4;
  const touchesBottom = bounds.maxY >= height - 4;

  const rand = createSeededRandom(20260419);
  const candidates: ParticleTarget[] = [];

  const BAYER_4X4 = [
    0 / 16, 8 / 16, 2 / 16, 10 / 16,
    12 / 16, 4 / 16, 14 / 16, 6 / 16,
    3 / 16, 11 / 16, 1 / 16, 9 / 16,
    15 / 16, 7 / 16, 13 / 16, 5 / 16,
  ];

  for (let y = Math.max(1, bounds.minY); y <= Math.min(height - 2, bounds.maxY); y++) {
    const nyBase = (y - bounds.minY) / spanY;
    const by = y & 3;

    for (let x = Math.max(1, bounds.minX); x <= Math.min(width - 2, bounds.maxX); x++) {
      const idx = y * width + x;
      if (!mask[idx]) continue;

      const nxBase = (x - bounds.minX) / spanX;
      const edgeFade = computeEdgeFade(
        nxBase,
        nyBase,
        touchesLeft,
        touchesRight,
        touchesBottom
      );
      if (edgeFade <= 0.04) continue;

      const tl = luma[idx - width - 1];
      const tc = luma[idx - width];
      const tr = luma[idx - width + 1];
      const ml = luma[idx - 1];
      const mr = luma[idx + 1];
      const bl = luma[idx + width - 1];
      const bc = luma[idx + width];
      const br = luma[idx + width + 1];

      const gx = -tl - 2 * ml - bl + tr + 2 * mr + br;
      const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
      const edgeMag = Math.min(1, Math.hypot(gx, gy) / 185);

      const rawNorm = Math.min(1, Math.max(0, (luma[idx] - pLow) / (pHigh - pLow)));
      // High-contrast photographic tonal separation: keep dark eyes/brows dark while retaining hair & suit grain
      const contrasted = Math.pow(rawNorm, 0.96);
      const isEdge = edgeMag > 0.2;

      const bayer = BAYER_4X4[(by << 2) | (x & 3)];
      const toneDensity = (0.24 + contrasted * 0.78 + edgeMag * 0.34) * Math.pow(edgeFade, 0.85);
      const threshold = bayer * 0.72 + rand() * 0.28;

      if (threshold < toneDensity) {
        // Ultra-tight facial precision in center, organic mist at cropped edges
        const dispersion = 0.14 + (1 - edgeFade) * 1.1;
        const jx = (rand() - 0.5) * dispersion;
        const jy = (rand() - 0.5) * dispersion;
        const nx = (x - bounds.minX + jx) / spanX;
        const ny = (y - bounds.minY + jy) / spanY;

        let brightness = 0.20 + contrasted * 0.80 + edgeMag * 0.22;
        brightness = Math.min(1, Math.max(0.12, brightness * edgeFade));

        const size = (0.72 + contrasted * 0.78 + (isEdge ? 0.14 : 0)) * (0.65 + 0.35 * edgeFade);

        candidates.push({
          nx: Math.min(1, Math.max(0, nx)),
          ny: Math.min(1, Math.max(0, ny)),
          size,
          brightness,
          isEdge,
        });
      }
    }
  }

  if (candidates.length <= maxParticles) {
    return candidates;
  }

  for (let i = candidates.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  return candidates.slice(0, maxParticles);
}
