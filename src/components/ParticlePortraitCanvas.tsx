import { useEffect, useRef, useState } from 'react';
import {
  buildPortraitParticles,
  segmentPortraitSubject,
  type ParticleTarget,
} from '../utils/portraitSegmentation';

interface ParticlePortraitCanvasProps {
  imageSrc: string;
  showParticles: boolean;
  coalescePortrait: boolean;
  immediateSettled: boolean;
  replayTrigger: number;
}

interface LiveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  size: number;
  brightness: number;
  bucket: number;
  isAmbient: boolean;
  driftVx: number;
  driftVy: number;
}

const TWO_PI = Math.PI * 2;
const BUCKET_COUNT = 8;
const BUCKET_STYLES = Array.from({ length: BUCKET_COUNT }, (_, idx) => {
  const t = idx / (BUCKET_COUNT - 1);
  const alpha = 0.14 + t * 0.86;
  const shade = Math.round(205 + t * 50);
  return `rgba(${shade}, ${shade + 2}, ${Math.min(255, shade + 4)}, ${alpha.toFixed(2)})`;
});

export function ParticlePortraitCanvas({
  imageSrc,
  showParticles,
  coalescePortrait,
  immediateSettled,
  replayTrigger,
}: ParticlePortraitCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const targetsDesktopRef = useRef<ParticleTarget[]>([]);
  const targetsMobileRef = useRef<ParticleTarget[]>([]);
  const aspectRef = useRef<number>(0.85);
  const particlesRef = useRef<LiveParticle[]>([]);
  const settledCacheRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });
  const shockRef = useRef<{ x: number; y: number; strength: number }>({
    x: 0,
    y: 0,
    strength: 0,
  });
  const flagsRef = useRef({
    showParticles,
    coalescePortrait,
    immediateSettled,
    inView: true,
    reducedMotion: false,
  });
  const wakeLoopRef = useRef<(() => void) | null>(null);

  const [readyCount, setReadyCount] = useState(0);

  flagsRef.current.showParticles = showParticles;
  flagsRef.current.coalescePortrait = coalescePortrait;
  flagsRef.current.immediateSettled = immediateSettled;

  useEffect(() => {
    wakeLoopRef.current?.();
  }, [showParticles, coalescePortrait, immediateSettled]);

  const computeLayout = (width: number, height: number) => {
    const aspect = aspectRef.current;
    const isNarrow = width < 640;
    const maxPortraitH = isNarrow ? height * 0.62 : height * 0.82;
    const maxPortraitW = isNarrow ? width * 0.94 : width * 0.68;

    let drawH = maxPortraitH;
    let drawW = drawH * aspect;
    if (drawW > maxPortraitW) {
      drawW = maxPortraitW;
      drawH = drawW / aspect;
    }

    const offsetX = (width - drawW) * 0.5;
    const offsetY = isNarrow
      ? Math.max(68, height * 0.085 + (maxPortraitH - drawH) * 0.35)
      : Math.max(62, height * 0.095);

    return { offsetX, offsetY, drawW, drawH };
  };

  /**
   * Pre-renders ultra-sharp circular micro-spheres at >= 2x DPR so settled portrait
   * looks crisp on both mobile and desktop viewports with 0% idle CPU.
   */
  const buildSettledCache = (
    list: LiveParticle[],
    width: number,
    height: number
  ) => {
    if (width === 0 || height === 0 || list.length === 0) {
      settledCacheRef.current = null;
      return;
    }
    const cacheDpr = Math.max(2.5, Math.min(window.devicePixelRatio || 1, 3));
    const cache = document.createElement('canvas');
    cache.width = Math.max(1, Math.round(width * cacheDpr));
    cache.height = Math.max(1, Math.round(height * cacheDpr));
    const g = cache.getContext('2d');
    if (!g) return;
    g.setTransform(cacheDpr, 0, 0, cacheDpr, 0, 0);

    const byBucket: LiveParticle[][] = Array.from({ length: BUCKET_COUNT }, () => []);
    for (let i = 0; i < list.length; i++) {
      byBucket[list[i].bucket].push(list[i]);
    }

    const CHUNK = 160;
    const radiusScale = width < 640 ? 0.52 : 0.55;
    for (let b = 0; b < BUCKET_COUNT; b++) {
      const group = byBucket[b];
      if (group.length === 0) continue;
      g.fillStyle = BUCKET_STYLES[b];
      for (let start = 0; start < group.length; start += CHUNK) {
        const end = Math.min(group.length, start + CHUNK);
        g.beginPath();
        for (let j = start; j < end; j++) {
          const p = group[j];
          const r = p.size * radiusScale;
          g.moveTo(p.tx + r, p.ty);
          g.arc(p.tx, p.ty, r, 0, TWO_PI);
        }
        g.fill();
      }
    }

    settledCacheRef.current = cache;
  };

  const getActiveTargets = (width: number): ParticleTarget[] => {
    const isNarrow = width < 640;
    return isNarrow && targetsMobileRef.current.length > 0
      ? targetsMobileRef.current
      : targetsDesktopRef.current;
  };

  const rebuildLiveParticles = (
    width: number,
    height: number,
    snapToTarget: boolean
  ) => {
    const targets = getActiveTargets(width);
    if (targets.length === 0 || width === 0 || height === 0) return;

    const { offsetX, offsetY, drawW, drawH } = computeLayout(width, height);
    const list: LiveParticle[] = [];
    const dotScale = width < 640 ? 0.88 : 1.12;

    for (let i = 0; i < targets.length; i++) {
      const t = targets[i];
      const tx = offsetX + t.nx * drawW;
      const ty = offsetY + t.ny * drawH;
      const sx = Math.random() * width;
      const sy = Math.random() * height;
      const bucket = Math.min(
        BUCKET_COUNT - 1,
        Math.max(0, Math.floor(t.brightness * BUCKET_COUNT))
      );

      list.push({
        x: snapToTarget ? tx : sx,
        y: snapToTarget ? ty : sy,
        vx: 0,
        vy: 0,
        tx,
        ty,
        sx,
        sy,
        size: t.size * dotScale,
        brightness: t.brightness,
        bucket,
        isAmbient: false,
        driftVx: (Math.random() - 0.5) * 0.24,
        driftVy: (Math.random() - 0.5) * 0.24,
      });
    }

    const ambientCount = width < 640 ? 55 : 110;
    for (let i = 0; i < ambientCount; i++) {
      const ax = Math.random() * width;
      const ay = Math.random() * height;
      const brightness = 0.14 + Math.random() * 0.28;
      list.push({
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        tx: ax,
        ty: ay,
        sx: ax,
        sy: ay,
        size: (width < 640 ? 0.75 : 0.9) + Math.random() * 0.7,
        brightness,
        bucket: Math.min(2, Math.floor(brightness * BUCKET_COUNT)),
        isAmbient: true,
        driftVx: (Math.random() - 0.5) * 0.14,
        driftVy: (Math.random() - 0.5) * 0.14,
      });
    }

    particlesRef.current = list;
    setReadyCount(targets.length);
    buildSettledCache(list, width, height);
    wakeLoopRef.current?.();
  };

  useEffect(() => {
    let cancelled = false;
    let idleId = 0;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = imageSrc;

    img.onload = () => {
      if (cancelled) return;

      const processPortrait = () => {
        if (cancelled) return;
        const sampleW = 380;
        const sampleH = Math.max(
          285,
          Math.round(sampleW * (img.naturalHeight / img.naturalWidth))
        );

        const offscreen = document.createElement('canvas');
        offscreen.width = sampleW;
        offscreen.height = sampleH;
        const ctx = offscreen.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const imageData = ctx.getImageData(0, 0, sampleW, sampleH);

        const seg = segmentPortraitSubject(imageData.data, sampleW, sampleH);
        const spanX = Math.max(1, seg.bounds.maxX - seg.bounds.minX);
        const spanY = Math.max(1, seg.bounds.maxY - seg.bounds.minY);
        aspectRef.current = spanX / spanY;

        const desktopParticles = buildPortraitParticles(
          imageData.data,
          sampleW,
          sampleH,
          16000
        );
        const mobileParticles = buildPortraitParticles(
          imageData.data,
          sampleW,
          sampleH,
          10500
        );

        targetsDesktopRef.current = desktopParticles;
        targetsMobileRef.current = mobileParticles;

        const canvas = canvasRef.current;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          rebuildLiveParticles(
            rect.width,
            rect.height,
            flagsRef.current.immediateSettled || flagsRef.current.reducedMotion
          );
        }
      };

      idleId = window.setTimeout(processPortrait, 12);
    };

    return () => {
      cancelled = true;
      window.clearTimeout(idleId);
    };
  }, [imageSrc]);

  useEffect(() => {
    if (replayTrigger === 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    rebuildLiveParticles(rect.width, rect.height, false);
  }, [replayTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    flagsRef.current.reducedMotion = mq.matches;

    let cssWidth = 0;
    let cssHeight = 0;
    let dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 2.5));
    let rafId = 0;
    let running = false;
    let fadeAlpha = flagsRef.current.immediateSettled ? 1 : 0;

    const buckets: LiveParticle[][] = Array.from(
      { length: BUCKET_COUNT },
      () => []
    );

    const drawFrame = () => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);
      const { showParticles: visible, coalescePortrait: coalesce, reducedMotion } =
        flagsRef.current;

      if (!visible) {
        fadeAlpha = 0;
        return false;
      }

      fadeAlpha = Math.min(1, fadeAlpha + 0.1);
      ctx.globalAlpha = fadeAlpha;

      const list = particlesRef.current;
      const ptr = pointerRef.current;
      const shock = shockRef.current;
      const repelRadius = 88;
      const repelRadiusSq = repelRadius * repelRadius;

      for (let b = 0; b < BUCKET_COUNT; b++) {
        buckets[b].length = 0;
      }

      let maxMotion = 0;

      for (let i = 0; i < list.length; i++) {
        const p = list[i];

        if (p.isAmbient) {
          if (!reducedMotion && !coalesce) {
            p.x += p.driftVx;
            p.y += p.driftVy;
            if (p.x < 0) p.x = cssWidth;
            if (p.x > cssWidth) p.x = 0;
            if (p.y < 0) p.y = cssHeight;
            if (p.y > cssHeight) p.y = 0;
          }
          buckets[p.bucket].push(p);
          continue;
        }

        if (reducedMotion) {
          p.x = p.tx;
          p.y = p.ty;
        } else if (coalesce) {
          const dx = p.tx - p.x;
          const dy = p.ty - p.y;
          p.vx = (p.vx + dx * 0.13) * 0.64;
          p.vy = (p.vy + dy * 0.13) * 0.64;

          if (ptr.active) {
            const mx = p.x - ptr.x;
            const my = p.y - ptr.y;
            const distSq = mx * mx + my * my;
            if (distSq > 0.01 && distSq < repelRadiusSq) {
              const dist = Math.sqrt(distSq);
              const force = ((repelRadius - dist) / repelRadius) * 2.8;
              p.vx += (mx / dist) * force;
              p.vy += (my / dist) * force;
            }
          }

          if (shock.strength > 0.2) {
            const sx = p.x - shock.x;
            const sy = p.y - shock.y;
            const dist = Math.hypot(sx, sy);
            if (dist > 1 && dist < 180) {
              const push = ((180 - dist) / 180) * shock.strength * 0.45;
              p.vx += (sx / dist) * push;
              p.vy += (sy / dist) * push;
            }
          }

          p.x += p.vx;
          p.y += p.vy;

          const energy = Math.abs(dx) + Math.abs(dy) + Math.abs(p.vx) + Math.abs(p.vy);
          if (energy > maxMotion) maxMotion = energy;
        } else {
          const cx = cssWidth * 0.5;
          const cy = cssHeight * 0.48;
          const rx = p.x - cx;
          const ry = p.y - cy;
          const dist = Math.hypot(rx, ry) + 1;
          const swirlSpeed = Math.min(18, 2200 / (dist + 95));
          const txVel = (-ry / dist) * swirlSpeed + (rx / dist) * 2.4;
          const tyVel = (rx / dist) * swirlSpeed + (ry / dist) * 2.4;
          p.vx = txVel;
          p.vy = tyVel;
          p.x += p.vx + p.driftVx * 2.5;
          p.y += p.vy + p.driftVy * 2.5;
          if (p.x < -20) p.x = cssWidth + 10;
          if (p.x > cssWidth + 20) p.x = -10;
          if (p.y < -20) p.y = cssHeight + 10;
          if (p.y > cssHeight + 20) p.y = -10;
          maxMotion = 1;
        }

        buckets[p.bucket].push(p);
      }

      const settledNow =
        fadeAlpha >= 0.99 &&
        coalesce &&
        !ptr.active &&
        shock.strength === 0 &&
        maxMotion <= 0.24;

      if (settledNow && settledCacheRef.current) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(settledCacheRef.current, 0, 0, cssWidth, cssHeight);
      } else {
        for (let b = 0; b < BUCKET_COUNT; b++) {
          const group = buckets[b];
          if (group.length === 0) continue;
          ctx.fillStyle = BUCKET_STYLES[b];
          ctx.beginPath();
          for (let j = 0; j < group.length; j++) {
            const p = group[j];
            ctx.rect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
          }
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;

      if (shock.strength > 0.1) {
        shock.strength *= 0.84;
      } else {
        shock.strength = 0;
      }

      return !settledNow;
    };

    const tick = () => {
      if (!flagsRef.current.inView) {
        running = false;
        return;
      }
      const needsAnotherFrame = drawFrame();
      if (needsAnotherFrame) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wakeLoop = () => {
      if (!running && flagsRef.current.inView) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };
    wakeLoopRef.current = wakeLoop;

    let lastIsNarrow = window.innerWidth < 640;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      cssWidth = rect.width;
      cssHeight = rect.height;
      dpr = Math.max(2, Math.min(window.devicePixelRatio || 1, 2.5));
      canvas.width = Math.max(1, Math.round(cssWidth * dpr));
      canvas.height = Math.max(1, Math.round(cssHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const nowNarrow = cssWidth < 640;
      const crossedBreakpoint = nowNarrow !== lastIsNarrow;
      lastIsNarrow = nowNarrow;

      if (targetsDesktopRef.current.length > 0) {
        if (particlesRef.current.length === 0 || crossedBreakpoint) {
          rebuildLiveParticles(
            cssWidth,
            cssHeight,
            flagsRef.current.immediateSettled || flagsRef.current.reducedMotion
          );
        } else {
          const { offsetX, offsetY, drawW, drawH } = computeLayout(
            cssWidth,
            cssHeight
          );
          const targets = getActiveTargets(cssWidth);
          const live = particlesRef.current;
          const dotScale = cssWidth < 640 ? 0.88 : 1.12;
          const snapNow =
            flagsRef.current.immediateSettled ||
            flagsRef.current.reducedMotion ||
            (!pointerRef.current.active && shockRef.current.strength === 0);
          for (let i = 0; i < targets.length && i < live.length; i++) {
            live[i].tx = offsetX + targets[i].nx * drawW;
            live[i].ty = offsetY + targets[i].ny * drawH;
            live[i].size = targets[i].size * dotScale;
            if (snapNow) {
              live[i].x = live[i].tx;
              live[i].y = live[i].ty;
              live[i].vx = 0;
              live[i].vy = 0;
            }
          }
          buildSettledCache(live, cssWidth, cssHeight);
          wakeLoop();
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const observer = new IntersectionObserver(
      (entries) => {
        flagsRef.current.inView = entries[0]?.isIntersecting ?? true;
        if (flagsRef.current.inView) wakeLoop();
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current.x = e.clientX - rect.left;
      pointerRef.current.y = e.clientY - rect.top;
      pointerRef.current.active = true;
      wakeLoop();
    };

    const onPointerLeave = () => {
      pointerRef.current.active = false;
      wakeLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      shockRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        strength: 18,
      };
      wakeLoop();
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);

    wakeLoop();

    return () => {
      cancelAnimationFrame(rafId);
      wakeLoopRef.current = null;
      window.removeEventListener('resize', resize);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      data-testid="portrait-canvas"
      data-particles-ready={readyCount > 0 ? 'true' : 'false'}
      data-particle-count={readyCount}
      aria-label="Interactive monochrome particle portrait of Abbos Abdurazokov"
      className="absolute inset-0 w-full h-full block cursor-crosshair"
    />
  );
}
