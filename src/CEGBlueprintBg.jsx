import React, { useEffect, useMemo, useRef } from 'react';
import { useLocation } from 'react-router-dom';

/*
const INK = '#7B1E3A';
const INK_FAINT = '#A65B70'; // Lighter shade for secondary lines
const PAPER = '#e5dccb';*/

const INK = '#64322e';       // Burgundy-sepia drafting ink
const INK_FAINT = '#8a5a54'; // Secondary construction & dust lines
const PAPER = '#e5dccb';     // Aged cream parchment

// Deterministic pseudo-random helper
function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function inkLine(x1, y1, x2, y2, seed, overshoot = 2.2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const sx = x1 - ux * overshoot * hash(seed);
  const sy = y1 - uy * overshoot * hash(seed + 1);
  const ex = x2 + ux * overshoot * hash(seed + 2);
  const ey = y2 + uy * overshoot * hash(seed + 3);

  const bend = (hash(seed + 4) - 0.5) * Math.min(1.4, len * 0.012);
  const mx = (sx + ex) / 2 + nx * bend;
  const my = (sy + ey) / 2 + ny * bend;

  return `M ${sx.toFixed(1)} ${sy.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`;
}

function inkRect(x, y, w, h, seed, overshoot = 1.6) {
  return [
    inkLine(x, y, x + w, y, seed, overshoot),
    inkLine(x + w, y, x + w, y + h, seed + 10, overshoot),
    inkLine(x + w, y + h, x, y + h, seed + 20, overshoot),
    inkLine(x, y + h, x, y, seed + 30, overshoot),
  ];
}

// Semicircular arch with vertical jambs
function inkArch(cx, baseY, halfW, springY, seed) {
  const r = halfW;
  return [
    inkLine(cx - halfW, baseY, cx - halfW, springY, seed, 1.2),
    inkLine(cx + halfW, baseY, cx + halfW, springY, seed + 5, 1.2),
    `M ${(cx - r).toFixed(1)} ${springY.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${(cx + r).toFixed(1)} ${springY.toFixed(1)}`,
  ];
}

// Alternating stone quoining along a vertical corner
function inkQuoins(x, yTop, yBot, count, side, seed) {
  const out = [];
  const step = (yBot - yTop) / count;
  for (let i = 0; i < count; i++) {
    const y = yTop + i * step;
    const w = (i % 2 === 0 ? 15 : 9) * side;
    out.push(inkLine(x, y, x + w, y, seed + i * 7, 0.8));
    out.push(inkLine(x + w, y, x + w, y + step * 0.62, seed + i * 7 + 2, 0.6));
    out.push(inkLine(x + w, y + step * 0.62, x, y + step * 0.62, seed + i * 7 + 4, 0.8));
  }
  return out;
}

// Radial stone voussoirs around an arch
function inkVoussoirs(cx, springY, rInner, rOuter, count, seed) {
  const out = [];
  out.push(
    `M ${(cx - rOuter).toFixed(1)} ${springY.toFixed(1)} A ${rOuter.toFixed(1)} ${rOuter.toFixed(1)} 0 0 1 ${(cx + rOuter).toFixed(1)} ${springY.toFixed(1)}`
  );
  for (let i = 0; i <= count; i++) {
    const a = Math.PI + (i / count) * Math.PI;
    out.push(
      inkLine(
        cx + Math.cos(a) * rInner,
        springY + Math.sin(a) * rInner,
        cx + Math.cos(a) * rOuter,
        springY + Math.sin(a) * rOuter,
        seed + i * 3,
        0.5
      )
    );
  }
  return out;
}

function buildCEGStrokes() {
  // Stage order: 0 ground -> 1 massing -> 2 tower & dome -> 3 arches -> 4 quoining & ornament
  const strokes = [];
  let s = 1;
  const push = (d, stage, weight = 1.05, faint = false) => {
    strokes.push({ d, stage, weight, faint });
  };
  const pushAll = (arr, stage, weight = 1.0, faint = false) => {
    arr.forEach((d) => push(d, stage, weight, faint));
  };

  const groundY = 548;
  const cx = 600;

  // 1. Ground datum & forecourt perspective lines
  push(inkLine(55, groundY, 1145, groundY, s++, 6), 0, 1.35);
  push(inkLine(55, groundY + 6, 1145, groundY + 6, s++, 4), 0, 0.7, true);
  [-360, -210, -85, 85, 210, 360].forEach((dx) => {
    push(inkLine(cx + dx, groundY + 6, cx + dx * 1.48, 650, s++, 3), 0, 0.65, true);
  });

  // 2. End pavilions (left: 112..196, right: 1004..1088)
  [112, 1004].forEach((px) => {
    pushAll(inkRect(px, 318, 84, groundY - 318, (s += 40)), 1, 1.2);
    push(inkLine(px - 6, 318, px + 90, 318, s++, 2), 1, 1.25);
    push(inkLine(px - 4, 330, px + 88, 330, s++, 2), 1, 0.85);
    push(inkLine(px, 434, px + 84, 434, s++, 2), 1, 0.95);

    const ocx = px + 42;
    const ocy = 376;
    push(`M ${ocx} ${ocy - 13} L ${ocx + 13} ${ocy} L ${ocx} ${ocy + 13} L ${ocx - 13} ${ocy} Z`, 4, 0.9);
    push(
      `M ${(ocx - 6).toFixed(1)} ${ocy} A 6 6 0 1 0 ${(ocx + 6).toFixed(1)} ${ocy} A 6 6 0 1 0 ${(ocx - 6).toFixed(1)} ${ocy}`,
      4,
      0.85
    );
    pushAll(inkRect(px + 28, 458, 28, 56, (s += 40)), 3, 0.9);
  });

  // 3. Symmetrical two-story wings (left: 196..482, right: 718..1004)
  [
    [196, 482],
    [718, 1004],
  ].forEach(([x0, x1]) => {
    push(inkLine(x0, 338, x1, 338, s++, 3), 1, 1.2);
    push(inkLine(x0, 348, x1, 348, s++, 3), 1, 0.85);
    push(inkLine(x0, 434, x1, 434, s++, 3), 1, 1.0);
    push(inkLine(x0, 443, x1, 443, s++, 3), 1, 0.8);

    const bays = 4;
    const bw = (x1 - x0) / bays;
    for (let i = 0; i < bays; i++) {
      const bx = x0 + (i + 0.5) * bw;
      if (i > 0) {
        push(inkLine(x0 + i * bw, 348, x0 + i * bw, groundY, s++, 1.5), 2, 0.75, true);
      }
      pushAll(inkArch(bx, 434, 21, 382, (s += 15)), 3, 1.0);
      pushAll(inkArch(bx, 434, 25, 382, (s += 15)), 3, 0.7, true);
      push(inkLine(bx - 21, 416, bx + 21, 416, s++, 1), 4, 0.85);
      for (let b = -15; b <= 15; b += 6) {
        push(inkLine(bx + b, 416, bx + b, 434, s++, 0.4), 4, 0.65);
      }
      pushAll(inkArch(bx, groundY, 21, 482, (s += 15)), 3, 1.05);
      pushAll(inkVoussoirs(bx, 482, 21, 29, 7, (s += 30)), 4, 0.72);
    }
  });

  // 4. Central tower block (x: 482..718, top: 274)
  pushAll(inkRect(482, 274, 236, groundY - 274, (s += 40)), 1, 1.25);
  push(inkLine(474, 274, 726, 274, s++, 2.5), 2, 1.3);
  push(inkLine(476, 283, 724, 283, s++, 2), 2, 0.9);
  push(inkLine(482, 304, 718, 304, s++, 2), 2, 0.95);
  for (let dx = 486; dx <= 714; dx += 8) {
    push(inkLine(dx, 304, dx, 310, s++, 0.3), 4, 0.65);
  }

  // Second-story central arches
  pushAll(inkArch(cx, 418, 22, 356, (s += 15)), 3, 1.1);
  pushAll(inkArch(cx, 418, 27, 356, (s += 15)), 3, 0.75, true);
  pushAll(inkArch(cx - 46, 418, 12, 372, (s += 15)), 3, 0.9);
  pushAll(inkArch(cx + 46, 418, 12, 372, (s += 15)), 3, 0.9);

  [507, 693].forEach((wx) => {
    pushAll(inkRect(wx - 11, 352, 22, 54, (s += 40)), 3, 0.85);
    pushAll(inkRect(wx - 11, 462, 22, 58, (s += 40)), 3, 0.85);
  });

  // 5. Projecting front portico (x: 522..678)
  pushAll(inkRect(522, 434, 156, groundY - 434, (s += 40)), 2, 1.25);
  push(inkLine(518, 416, 682, 416, s++, 2), 2, 1.15);
  push(inkLine(520, 422, 680, 422, s++, 1.5), 2, 0.85);
  for (let bx = 528; bx <= 672; bx += 8) {
    push(inkLine(bx, 422, bx, 434, s++, 0.4), 4, 0.65);
  }
  pushAll(inkArch(cx, groundY, 38, 492, (s += 15)), 3, 1.2);
  pushAll(inkVoussoirs(cx, 492, 38, 50, 11, (s += 45)), 4, 0.8);

  // 6. Clock tower pedestal, octagonal drum, clock face & dome (clean, no extra side line)
  pushAll(inkRect(526, 238, 148, 36, (s += 40)), 2, 1.15);
  push(inkLine(520, 238, 680, 238, s++, 2), 2, 1.2);

  pushAll(inkRect(556, 152, 88, 86, (s += 40)), 2, 1.2);
  push(inkLine(556, 152, 530, 160, s++, 1.2), 2, 1.1);
  push(inkLine(530, 160, 530, 238, s++, 1.2), 2, 1.1);
  push(inkLine(644, 152, 670, 160, s++, 1.2), 2, 1.1);
  push(inkLine(670, 160, 670, 238, s++, 1.2), 2, 1.1);

  pushAll(inkRect(536, 166, 14, 64, (s += 40)), 4, 0.8);
  pushAll(inkRect(650, 166, 14, 64, (s += 40)), 4, 0.8);

  const clockY = 192;
  const cr = 18;
  push(`M ${cx - cr} ${clockY} A ${cr} ${cr} 0 1 0 ${cx + cr} ${clockY} A ${cr} ${cr} 0 1 0 ${cx - cr} ${clockY}`, 3, 1.15);
  push(
    `M ${cx - (cr + 3)} ${clockY} A ${cr + 3} ${cr + 3} 0 1 0 ${cx + (cr + 3)} ${clockY} A ${cr + 3} ${cr + 3} 0 1 0 ${cx - (cr + 3)} ${clockY}`,
    3,
    0.75
  );
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    push(
      inkLine(
        cx + Math.cos(a) * (cr - 4),
        clockY + Math.sin(a) * (cr - 4),
        cx + Math.cos(a) * (cr - 1),
        clockY + Math.sin(a) * (cr - 1),
        s++,
        0.2
      ),
      4,
      0.7
    );
  }
  push(inkLine(cx, clockY, cx - 8, clockY - 5, s++, 0.3), 4, 1.1);
  push(inkLine(cx, clockY, cx + 10, clockY - 7, s++, 0.3), 4, 0.95);

  // Overhanging octagonal cornice & dome
  push(inkLine(514, 152, 686, 152, s++, 2), 2, 1.25);
  push(inkLine(514, 152, 534, 138, s++, 1.5), 2, 1.15);
  push(inkLine(686, 152, 666, 138, s++, 1.5), 2, 1.15);
  push(inkLine(534, 138, 666, 138, s++, 2), 2, 1.15);
  pushAll(inkRect(542, 126, 116, 12, (s += 40)), 2, 1.0);
  push('M 542 126 A 58 58 0 0 1 658 126', 2, 1.35);
  push('M 546 116 Q 600 110 654 116', 4, 0.65, true);

  // 7. Corner stone quoining
  pushAll(inkQuoins(482, 284, groundY - 4, 16, 1, (s += 120)), 4, 0.8);
  pushAll(inkQuoins(718, 284, groundY - 4, 16, -1, (s += 120)), 4, 0.8);
  pushAll(inkQuoins(112, 332, groundY - 4, 13, 1, (s += 100)), 4, 0.75);
  pushAll(inkQuoins(196, 332, groundY - 4, 13, -1, (s += 100)), 4, 0.75);
  pushAll(inkQuoins(1004, 332, groundY - 4, 13, 1, (s += 100)), 4, 0.75);
  pushAll(inkQuoins(1088, 332, groundY - 4, 13, -1, (s += 100)), 4, 0.75);

  return strokes;
}

// Subtle vintage burgundy specks/dust matching aged drafting paper
function buildVintageDust(count = 95) {
  const specks = [];
  for (let i = 0; i < count; i++) {
    const x = 45 + hash(i * 19 + 1) * 1110;
    const y = 45 + hash(i * 19 + 2) * 630;
    const r = 0.55 + hash(i * 19 + 3) * 1.45;
    const alpha = 0.08 + hash(i * 19 + 4) * 0.16;
    specks.push({ x, y, r, alpha });
  }
  return specks;
}

export default function CEGBlueprintBg({
  loop = false,
  drawSeconds = 11,
  holdSeconds = 3,
  navbarOffset = 56,
  opacity = 0.92,
  loaderPhase = false,
}) {
  const strokes = useMemo(() => buildCEGStrokes(), []);
  const dust = useMemo(() => buildVintageDust(95), []);
  const svgRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return undefined;

    let rafId = 0;
    const updateScrollZoom = () => {
      rafId = 0;
      const isMobile = window.matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)').matches;
      const progress = loaderPhase
        ? 0
        : pathname !== '/'
          ? 1
          : Math.min(1, Math.max(0, window.scrollY / Math.max(320, window.innerHeight * 0.72)));

      const scale = isMobile ? 1 : 1 + progress * 2.8;
      const nextOpacity = Math.max(0, opacity * (1 - progress));
      svg.style.transform = isMobile ? 'none' : `scale(${scale.toFixed(3)})`;
      svg.style.opacity = nextOpacity.toFixed(3);
    };

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateScrollZoom);
    };

    updateScrollZoom();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [loaderPhase, opacity, pathname]);

  const textAppearAt = Math.max(2, drawSeconds * 0.94);
  const totalCycle = drawSeconds + holdSeconds;
  const stageWindow = [0.0, 0.14, 0.34, 0.56, 0.76];

  const css = `
    @keyframes cegDrawOnce {
      to { stroke-dashoffset: 0; }
    }
    @keyframes cegDrawLoop {
      0% { stroke-dashoffset: 1; opacity: 1; }
      72% { stroke-dashoffset: 0; opacity: 1; }
      92% { stroke-dashoffset: 0; opacity: 1; }
      100% { stroke-dashoffset: 0; opacity: 0; }
    }
    @keyframes cegTitleOnce {
      0% { opacity: 0; }
      100% { opacity: 0.85; }
    }
    @keyframes cegTitleLoop {
      0%, 74% { opacity: 0; }
      81% { opacity: 0.85; }
      92% { opacity: 0.85; }
      100% { opacity: 0; }
    }
    @media (max-width: 900px), (max-aspect-ratio: 1/1) {
      .ceg-blueprint-svg {
        width: 112% !important;
        max-width: none !important;
        height: auto !important;
        margin-left: -6%;
        margin-top: clamp(52px, 7.5vh, 78px);
      }

      .ceg-blueprint-svg.ceg-blueprint-svg--centered {
        width: 100% !important;
        height: 100% !important;
        margin-left: 0;
        margin-top: 0;
      }
    }
  `;

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: '100lvh',
        minHeight: '100vh',
        zIndex: -1,
        overflow: 'hidden',
        pointerEvents: 'none',
        backgroundColor: PAPER,
        // Warm cream center with dusty rose-burgundy edge vignette + subtle crosshatch/dot weave
        backgroundImage: `
          radial-gradient(ellipse at 50% 46%, rgba(246, 236, 206, 0.65) 18%, rgba(188, 134, 122, 0.24) 68%, rgba(118, 62, 58, 0.42) 100%),
          radial-gradient(rgba(100, 50, 46, 0.12) 0.75px, transparent 0.75px),
          radial-gradient(rgba(100, 50, 46, 0.08) 0.65px, transparent 0.65px),
          repeating-linear-gradient(0deg, rgba(100, 50, 46, 0.07) 0 1px, transparent 1px 16px),
          repeating-linear-gradient(90deg, rgba(100, 50, 46, 0.07) 0 1px, transparent 1px 16px),
          repeating-linear-gradient(0deg, rgba(100, 50, 46, 0.15) 0 1px, transparent 1px 80px),
          repeating-linear-gradient(90deg, rgba(100, 50, 46, 0.15) 0 1px, transparent 1px 80px)
        `,
        backgroundSize: `
          100% 100%,
          5px 5px,
          5px 5px,
          100% 100%,
          100% 100%,
          100% 100%,
          100% 100%
        `,
        backgroundPosition: `
          0 0,
          0 0,
          2.5px 2.5px,
          0 0,
          0 0,
          0 0,
          0 0
        `,
      }}
    >
      <style>{css}</style>

      <svg
        ref={svgRef}
        className={`ceg-blueprint-svg${loaderPhase && pathname !== '/' ? ' ceg-blueprint-svg--centered' : ''}`}
        viewBox="0 0 1200 740"
        preserveAspectRatio="xMidYMid meet"
        style={{
          width: '100%',
          height: '100%',
          opacity,
          transformOrigin: '50% 80%',
          willChange: 'transform, opacity',
        }}
      >
        <defs>
          {/* Soft aged parchment mottling & paper grain */}
          <filter id="ceg-paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.035"
              numOctaves="3"
              seed="14"
              result="mottle"
            />
            <feColorMatrix
              type="matrix"
              values="0.39 0 0 0 0.42
                      0.19 0 0 0 0.25
                      0.18 0 0 0 0.22
                      0 0 0 0.11 0"
              in="mottle"
              result="agedPatch"
            />
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              seed="9"
              result="grain"
            />
            <feColorMatrix type="saturate" values="0" in="grain" result="monoGrain" />
            <feComponentTransfer in="monoGrain" result="softGrain">
              <feFuncA type="linear" slope="0.06" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode in="agedPatch" />
              <feMergeNode in="softGrain" />
            </feMerge>
          </filter>
        </defs>

        {/* Shifted down so top navbar has clean breathing room */}
        <g transform={`translate(0, ${navbarOffset})`}>
          {/* Left architectural scale ticks */}
          {/*
          <g stroke={INK_FAINT} fill={INK_FAINT} fontFamily="Georgia, serif" fontSize="11">
            <line x1="34" y1="70" x2="34" y2="610" strokeWidth="0.8" />
            {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n, i) => {
              const y = 90 + i * 58;
              return (
                <g key={n}>
                  <line x1="26" y1={y} x2="34" y2={y} strokeWidth="0.8" />
                  <text x="14" y={y + 4}>{n}</text>
                </g>
              );
            })}
          </g>
          */}
          {/* Subtle vintage burgundy dust specks */}
          <g fill={INK_FAINT}>
            {dust.map((d, i) => (
              <circle
                key={i}
                cx={d.x.toFixed(1)}
                cy={d.y.toFixed(1)}
                r={d.r.toFixed(2)}
                opacity={d.alpha.toFixed(2)}
              />
            ))}
          </g>

          {/* Outline-only ink elevation */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((st, idx) => {
              const baseDelay = stageWindow[st.stage] * drawSeconds;
              const localJitter = ((idx % 19) / 19) * (drawSeconds * 0.16);
              const delay = baseDelay + localJitter;
              const dur = Math.max(0.45, drawSeconds * 0.14);

              return (
                <path
                  key={idx}
                  d={st.d}
                  pathLength={1}
                  stroke={st.faint ? INK_FAINT : INK}
                  strokeWidth={st.weight}
                  strokeDasharray={1}
                  strokeDashoffset={1}
                  style={
                    loop
                      ? {
                        animation: `cegDrawLoop ${totalCycle}s ease-out ${delay.toFixed(2)}s infinite`,
                      }
                      : {
                        animation: `cegDrawOnce ${dur.toFixed(2)}s ease-out ${delay.toFixed(2)}s forwards`,
                      }
                  }
                />
              );
            })}
          </g>

          {/* Appears after the building drawing finishes */}
          <text
            x="600"
            y="297"
            textAnchor="middle"
            fill={INK}
            fontFamily="Georgia, 'Times New Roman', serif"
            fontSize="8.6"
            letterSpacing="1.6"
            style={{
              opacity: 0,
              animation: loop
                ? `cegTitleLoop ${totalCycle}s ease-in forwards`
                : `cegTitleOnce 0.9s ease-in ${textAppearAt.toFixed(2)}s forwards`,
            }}
          >
            COLLEGE OF ENGINEERING GUINDY
          </text>
        </g>

        <rect width="1200" height="740" filter="url(#ceg-paper-grain)" />
      </svg>
    </div>
  );
}