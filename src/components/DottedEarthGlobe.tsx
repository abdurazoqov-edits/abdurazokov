import { useEffect, useRef } from 'react';

interface DottedEarthGlobeProps {
  /** 'hero' centers full globe slightly above PORTFOLIO; 'boot' fills viewport behind loader lens */
  mode?: 'hero' | 'boot';
  className?: string;
}

type LonLat = readonly [number, number];

/**
 * Simplified real-world continent polygons [lon, lat] for crisp, recognizable
 * eDEX-UI / tactical-monitor dotted globe silhouettes matching the reference video.
 */
const CONTINENT_POLYGONS: readonly (readonly LonLat[])[] = [
  // North America
  [
    [-168, 66], [-162, 70], [-140, 70], [-126, 71], [-110, 69], [-96, 68],
    [-82, 66], [-78, 59], [-64, 60], [-56, 52], [-66, 44], [-70, 41],
    [-75, 36], [-80, 26], [-83, 29], [-90, 29], [-97, 26], [-96, 19],
    [-89, 21], [-83, 10], [-78, 8], [-82, 9], [-92, 14], [-105, 19],
    [-112, 24], [-117, 32], [-123, 38], [-124, 48], [-134, 56], [-152, 60],
    [-164, 55],
  ],
  // Greenland
  [
    [-52, 60], [-42, 60], [-22, 70], [-18, 80], [-36, 83], [-58, 81],
    [-68, 76], [-56, 68],
  ],
  // South America
  [
    [-78, 9], [-70, 12], [-60, 8], [-50, 2], [-35, -6], [-38, -14],
    [-42, -23], [-52, -34], [-58, -38], [-65, -45], [-68, -54], [-74, -52],
    [-72, -38], [-71, -20], [-81, -5], [-79, 2],
  ],
  // Europe (continental)
  [
    [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [8, 54], [10, 57],
    [12, 55], [16, 55], [22, 55], [26, 59], [28, 60], [22, 64], [16, 69],
    [28, 71], [40, 68], [52, 68], [60, 65], [56, 50], [42, 46], [30, 46],
    [26, 40], [20, 38], [16, 40], [14, 45], [8, 44], [2, 42], [-4, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [1, 51], [2, 53], [-2, 58], [-6, 58], [-8, 54],
  ],
  // Scandinavia boost for clarity
  [
    [5, 59], [11, 59], [18, 60], [24, 66], [30, 70], [18, 70], [10, 64],
  ],
  // Africa
  [
    [-16, 15], [-17, 21], [-10, 30], [-6, 36], [4, 37], [11, 37],
    [15, 32], [25, 32], [33, 31], [38, 22], [44, 12], [51, 11],
    [48, 4], [41, -4], [40, -15], [35, -24], [28, -33], [19, -35],
    [14, -22], [12, -8], [9, 4], [0, 5], [-8, 4], [-14, 9],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -14], [48, -12], [44, -18],
  ],
  // Eurasia (Asia + Middle East + Russia + India + SE Asia + China)
  [
    [26, 40], [36, 36], [36, 28], [43, 13], [59, 22], [52, 26], [56, 27],
    [66, 25], [73, 21], [77, 8], [82, 16], [89, 22], [94, 17], [98, 12],
    [101, 2], [104, 10], [109, 12], [108, 20], [114, 22], [122, 31],
    [120, 38], [128, 35], [130, 42], [140, 48], [142, 54], [156, 56],
    [164, 60], [178, 66], [160, 70], [135, 73], [105, 76], [78, 72],
    [60, 70], [56, 50], [42, 46], [32, 46],
  ],
  // Japan
  [
    [130, 31], [136, 34], [141, 38], [144, 44], [140, 44], [135, 36], [130, 33],
  ],
  // Indonesia / Borneo
  [
    [96, 5], [104, -5], [115, -8], [114, -4], [102, 2],
  ],
  [
    [109, 1], [117, 6], [118, -2], [112, -3],
  ],
  // Australia
  [
    [114, -22], [122, -17], [131, -12], [137, -13], [142, -11], [148, -20],
    [153, -28], [150, -37], [141, -38], [130, -32], [116, -35], [113, -26],
  ],
  // New Zealand
  [
    [167, -46], [173, -41], [178, -37], [175, -35], [171, -42],
  ],
  // Antarctica top rim
  [
    [-180, -76], [-120, -72], [-60, -68], [0, -71], [60, -69], [120, -70],
    [180, -76], [180, -90], [-180, -90],
  ],
];

interface GlobeDot {
  lat: number;
  lon: number;
  cosLat: number;
  sinLat: number;
  isLand: boolean;
}

interface PingTarget {
  name: string;
  lat: number;
  lon: number;
  offset: number;
}

const PING_TARGETS: readonly PingTarget[] = [
  { name: 'UZ', lat: 41.3, lon: 69.2, offset: 0.0 },
  { name: 'UK', lat: 51.5, lon: -0.1, offset: 0.25 },
  { name: 'KR', lat: 37.6, lon: 127.0, offset: 0.5 },
  { name: 'US', lat: 40.7, lon: -74.0, offset: 0.72 },
  { name: 'DE', lat: 50.1, lon: 8.7, offset: 0.14 },
  { name: 'JP', lat: 35.7, lon: 139.7, offset: 0.62 },
];

function pointInPolygon(lon: number, lat: number, poly: readonly LonLat[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > lat !== yj > lat &&
      lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLandCoordinate(lon: number, lat: number): boolean {
  for (let i = 0; i < CONTINENT_POLYGONS.length; i++) {
    if (pointInPolygon(lon, lat, CONTINENT_POLYGONS[i])) {
      return true;
    }
  }
  return false;
}

const DEG_TO_RAD = Math.PI / 180;

function buildGlobeDots(): GlobeDot[] {
  const dots: GlobeDot[] = [];
  // Uniformly spaced parallels mirroring the dotted monitor globe in k_a1780ebf.mp4
  const latStep = 2.6;
  for (let latDeg = -78; latDeg <= 80; latDeg += latStep) {
    const lat = latDeg * DEG_TO_RAD;
    const cosLat = Math.cos(lat);
    const sinLat = Math.sin(lat);
    const count = Math.max(12, Math.round(132 * cosLat));
    for (let i = 0; i < count; i++) {
      const lonDeg = (i / count) * 360 - 180;
      const land = isLandCoordinate(lonDeg, latDeg);
      // Include all land dots + sparse faint ocean graticule dots every 3rd meridian
      if (land || (Math.abs(latDeg) % 10.4 < 2.2 && i % 4 === 0)) {
        dots.push({
          lat,
          lon: lonDeg * DEG_TO_RAD,
          cosLat,
          sinLat,
          isLand: land,
        });
      }
    }
  }
  return dots;
}

const GLOBE_DOTS = buildGlobeDots();

function projectPoint(
  cosLat: number,
  sinLat: number,
  lon: number,
  rotY: number,
  tiltX: number,
  cx: number,
  cy: number,
  radius: number
) {
  const a = lon + rotY;
  const x = cosLat * Math.sin(a);
  const y0 = sinLat;
  const z0 = cosLat * Math.cos(a);

  const cosT = Math.cos(tiltX);
  const sinT = Math.sin(tiltX);
  const y = y0 * cosT - z0 * sinT;
  const z = y0 * sinT + z0 * cosT;

  return {
    sx: cx + x * radius,
    sy: cy - y * radius,
    z,
  };
}

export function DottedEarthGlobe({ mode = 'hero', className = '' }: DottedEarthGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{ active: boolean; lastX: number; velX: number }>({
    active: false,
    lastX: 0,
    velX: 0,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    // Start oriented over Europe / Uzbekistan / Asia so it's immediately iconic
    let rotY = -1.1;
    let time = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      time += 0.016;
      if (!dragRef.current.active) {
        dragRef.current.velX *= 0.94;
        rotY += 0.0046 + dragRef.current.velX;
      }

      ctx.clearRect(0, 0, width, height);

      const isNarrow = width < 640;
      const cx = width * 0.5;
      const cy = mode === 'boot'
        ? height * 0.5
        : isNarrow
          ? height * 0.43
          : height * 0.46;

      const radius = mode === 'boot'
        ? Math.min(width, height) * (isNarrow ? 0.44 : 0.37)
        : isNarrow
          ? Math.min(width * 0.44, height * 0.32)
          : Math.min(width * 0.255, height * 0.39);

      const tiltX = 0.26;

      // Subtle atmospheric inner sphere glow matching video navy-ice halo
      const halo = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.62,
        cx,
        cy,
        radius * 1.18
      );
      halo.addColorStop(0, 'rgba(30, 58, 108, 0.05)');
      halo.addColorStop(0.75, 'rgba(148, 197, 255, 0.08)');
      halo.addColorStop(1, 'rgba(3, 5, 10, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // Fine sphere outline ring
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(200, 228, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Outer subtle latitude equatorial horizon line (just like video frame 00:01)
      ctx.beginPath();
      ctx.moveTo(cx - radius * 1.24, cy + radius * 0.06);
      ctx.lineTo(cx + radius * 1.24, cy + radius * 0.06);
      ctx.strokeStyle = 'rgba(186, 220, 255, 0.07)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Subtle meridian arc grid lines
      ctx.strokeStyle = 'rgba(180, 215, 255, 0.055)';
      ctx.lineWidth = 0.7;
      for (let m = 0; m < 6; m++) {
        const mLon = (m / 6) * Math.PI * 2;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -84; latDeg <= 84; latDeg += 6) {
          const lat = latDeg * DEG_TO_RAD;
          const pt = projectPoint(Math.cos(lat), Math.sin(lat), mLon, rotY, tiltX, cx, cy, radius);
          if (pt.z < -0.1) {
            started = false;
            continue;
          }
          if (!started) {
            ctx.moveTo(pt.sx, pt.sy);
            started = true;
          } else {
            ctx.lineTo(pt.sx, pt.sy);
          }
        }
        ctx.stroke();
      }

      // Batch back/front hemisphere dots into 4 luminance buckets for silky 60fps
      const buckets: Array<Array<{ x: number; y: number; r: number }>> = [[], [], [], []];

      for (let i = 0; i < GLOBE_DOTS.length; i++) {
        const d = GLOBE_DOTS[i];
        const { sx, sy, z } = projectPoint(d.cosLat, d.sinLat, d.lon, rotY, tiltX, cx, cy, radius);

        if (!d.isLand) {
          if (z > -0.25) {
            buckets[0].push({ x: sx, y: sy, r: isNarrow ? 0.6 : 0.7 });
          }
          continue;
        }

        if (z < -0.1) {
          // Far hemisphere silhouette visible faintly like the transparent video globe
          buckets[0].push({ x: sx, y: sy, r: isNarrow ? 0.7 : 0.85 });
        } else if (z < 0.35) {
          buckets[1].push({ x: sx, y: sy, r: isNarrow ? 0.95 : 1.15 });
        } else if (z < 0.72) {
          buckets[2].push({ x: sx, y: sy, r: isNarrow ? 1.15 : 1.4 });
        } else {
          buckets[3].push({ x: sx, y: sy, r: isNarrow ? 1.3 : 1.6 });
        }
      }

      const styles = [
        'rgba(165, 200, 238, 0.16)',
        'rgba(195, 220, 248, 0.44)',
        'rgba(222, 238, 255, 0.74)',
        'rgba(248, 252, 255, 0.96)',
      ];

      for (let b = 0; b < 4; b++) {
        const group = buckets[b];
        if (group.length === 0) continue;
        ctx.fillStyle = styles[b];
        for (let start = 0; start < group.length; start += 180) {
          const end = Math.min(group.length, start + 180);
          ctx.beginPath();
          for (let j = start; j < end; j++) {
            const p = group[j];
            ctx.moveTo(p.x + p.r, p.y);
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          }
          ctx.fill();
        }
      }

      // Draw animated great-circle signal arc between Uzbekistan & active nodes
      const uz = PING_TARGETS[0];
      const uzPt = projectPoint(
        Math.cos(uz.lat * DEG_TO_RAD),
        Math.sin(uz.lat * DEG_TO_RAD),
        uz.lon * DEG_TO_RAD,
        rotY,
        tiltX,
        cx,
        cy,
        radius
      );
      if (uzPt.z > 0.08) {
        for (let k = 1; k < 4; k++) {
          const dst = PING_TARGETS[k];
          const dstPt = projectPoint(
            Math.cos(dst.lat * DEG_TO_RAD),
            Math.sin(dst.lat * DEG_TO_RAD),
            dst.lon * DEG_TO_RAD,
            rotY,
            tiltX,
            cx,
            cy,
            radius
          );
          if (dstPt.z < 0.05) continue;
          const midX = (uzPt.sx + dstPt.sx) * 0.5;
          const midY = (uzPt.sy + dstPt.sy) * 0.5 - Math.hypot(dstPt.sx - uzPt.sx, dstPt.sy - uzPt.sy) * 0.24;
          ctx.beginPath();
          ctx.moveTo(uzPt.sx, uzPt.sy);
          ctx.quadraticCurveTo(midX, midY, dstPt.sx, dstPt.sy);
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.26)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Expanding circular radar ping rings on target cities (matching video frames 00:01–00:18)
      for (const target of PING_TARGETS) {
        const pt = projectPoint(
          Math.cos(target.lat * DEG_TO_RAD),
          Math.sin(target.lat * DEG_TO_RAD),
          target.lon * DEG_TO_RAD,
          rotY,
          tiltX,
          cx,
          cy,
          radius
        );
        if (pt.z < 0.06) continue;
        const p = (time * 0.55 + target.offset) % 1;
        const ringR = 2.5 + p * (isNarrow ? 18 : 26);

        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - p) * 0.68).toFixed(2)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = target.name === 'UZ' ? '#7dd3fc' : '#ffffff';
        ctx.fill();
      }

      rafId = requestAnimationFrame(draw);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (mode !== 'hero') return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.velX = 0;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      dragRef.current.lastX = e.clientX;
      const delta = dx * 0.0055;
      rotY += delta;
      dragRef.current.velX = delta * 0.5;
    };

    const onPointerUp = () => {
      dragRef.current.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    if (mode === 'hero') {
      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    }

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      if (mode === 'hero') {
        canvas.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
      }
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      data-testid={mode === 'hero' ? 'globe-canvas' : 'boot-globe-canvas'}
      aria-label={mode === 'hero' ? 'Interactive rotating 3D dotted Earth globe' : undefined}
      aria-hidden={mode === 'boot' ? true : undefined}
      className={`absolute inset-0 w-full h-full block ${
        mode === 'hero' ? 'cursor-grab active:cursor-grabbing' : 'pointer-events-none'
      } ${className}`}
    />
  );
}
