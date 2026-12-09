'use client';

import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import './Envelope.css';

const TAU = Math.PI * 2;
const STEP = 1 / 240;
const MAX_ITEMS = 6;
const DEFAULT_ITEMS = [
  { title: 'Vision I' },
  { title: 'Vision II' },
  { title: 'Vision III' },
];

const FLAP_REST = [
  { x: 0.14, rise: 0, r: 2.5 },
  { x: -0.14, rise: 0.04, r: -3 },
  { x: 0, rise: 0.08, r: 0.5 },
  { x: 0.2, rise: 0.06, r: 4 },
  { x: -0.2, rise: 0.07, r: -4.5 },
  { x: 0.06, rise: 0.09, r: 1.5 },
];
const SPREAD_TURN = [3.5, -4, 2.5, -4.5, 4, -2.5];
const SPREAD_DROP = [0.02, -0.03, 0.03, -0.02, 0.03, -0.03];
const FLAP_ANGLES = { open: -166, peek: -12, rest: 0 };

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const parseColor = (() => {
  let context = null;
  const cache = new Map();
  return (value) => {
    const key = String(value);
    if (cache.has(key)) return cache.get(key);
    let rgb = [217, 197, 165];
    if (typeof document !== 'undefined') {
      context ??= document
        .createElement('canvas')
        .getContext('2d', { willReadFrequently: true });
      if (context) {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = '#d9c5a5';
        context.fillStyle = key;
        context.fillRect(0, 0, 1, 1);
        rgb = Array.from(context.getImageData(0, 0, 1, 1).data.slice(0, 3));
      }
    }
    cache.set(key, rgb);
    return rgb;
  };
})();

const mixRgb = (rgb, target, amount) =>
  rgb.map((channel, i) => Math.round(channel + (target[i] - channel) * amount));
const rgbString = (rgb) => `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;

const multiply = (a, b) => {
  const out = new Array(16);
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[row] * b[col * 4] +
        a[4 + row] * b[col * 4 + 1] +
        a[8 + row] * b[col * 4 + 2] +
        a[12 + row] * b[col * 4 + 3];
    }
  }
  return out;
};

const chain = (...list) => list.reduce(multiply);
const move = (x, y, z = 0) => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1];
const stretch = (x, y) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];

const turnX = (degrees) => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1];
};

const turnY = (degrees) => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1];
};

const turnZ = (degrees) => {
  const r = (degrees * Math.PI) / 180;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
};

const toCss = (m) =>
  `matrix3d(${m.map((v) => (Math.abs(v) < 1e-7 ? 0 : Number(v.toFixed(6)))).join(', ')})`;

const measureEnvelope = (scale, cornerRadius) => {
  const w = 252 * scale;
  const h = 166 * scale;
  const flapH = 92 * scale;
  const r = Math.max(0, cornerRadius) * scale;
  const docW = w * 0.62;
  const docH = docW * 1.16;
  return { w, h, flapH, r, docW, docH, scale };
};

const renderItem = (item) => {
  if (isValidElement(item)) return item;
  if (typeof item === 'string' || typeof item === 'number') {
    return <div className="envelope-fallback-card">{String(item)}</div>;
  }
  if (item && typeof item === 'object') {
    if (item.content) return item.content;
    if (item.image) {
      return (
        <div className="envelope-fallback-card">
          <img src={item.image} alt={item.alt ?? item.title ?? ''} draggable={false} />
        </div>
      );
    }
    return (
      <div className="envelope-fallback-card">
        <strong>{item.title}</strong>
        {item.description && <p>{item.description}</p>}
      </div>
    );
  }
  return <div className="envelope-fallback-card" />;
};

const placeCard = (rank, count, isOpen, layout, g) => {
  const rest = FLAP_REST[rank] ?? FLAP_REST[FLAP_REST.length - 1];
  const hiddenY = g.h * 0.56;
  const mid = (count - 1) / 2;

  if (!isOpen) {
    return {
      x: g.w / 2 + rest.x * g.w * 0.45,
      y: hiddenY,
      z: 0,
      r: rest.r,
      ry: 0,
      s: 0.72,
      alpha: 0,
    };
  }

  const popY = -18 * g.scale;
  if (layout === 'stack') {
    const strip = Math.min(34 * g.scale, (g.h * 0.58) / Math.max(1, count - 1));
    const fit = 1.04 - rank * 0.04;
    return {
      x: g.w / 2,
      y: popY - rank * strip,
      z: 28 * g.scale,
      r: 0,
      ry: 0,
      s: fit,
      alpha: 1,
    };
  }

  const gap = 14 * g.scale;
  const fit = Math.min(0.94, (g.w * 2.4 - gap * (count - 1)) / (count * g.docW));
  const step = g.docW * fit + gap;
  const tidy = layout === 'row';

  return {
    x: g.w / 2 + (rank - mid) * step,
    y: popY + (tidy ? 0 : SPREAD_DROP[rank] * g.h * 0.55),
    z: 28 * g.scale,
    r: tidy ? 0 : SPREAD_TURN[rank] * 0.5,
    ry: 0,
    s: fit,
    alpha: 1,
  };
};

const Envelope = ({
  items,
  label,
  sealLogo = '/assets/csea-burgundy.png',
  sealAlt = 'CSEA Seal',
  color = '#d9c5a5',
  paperColor = '#efe4cf',
  cornerRadius = 6,
  layout = 'spread',
  size = 1.55,
  openOn = 'click',
  open,
  defaultOpen = false,
  onOpenChange,
  onItemClick,
  zoomOnClick = true,
  peek = true,
  tilt = 0.35,
  bounce = 0.38,
  speed = 1,
  closeOnOutsideClick = true,
  className = '',
  style,
  children,
}) => {
  const rootRef = useRef(null);
  const backRef = useRef(null);
  const pocketRef = useRef(null);
  const flapRef = useRef(null);
  const sealRef = useRef(null);
  const groundRef = useRef(null);
  const itemRefs = useRef([]);
  const engineRef = useRef(null);

  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const [responsiveScale, setResponsiveScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      const vw = window.innerWidth;
      if (vw <= 440) setResponsiveScale(0.62);
      else if (vw <= 640) setResponsiveScale(0.76);
      else if (vw <= 920) setResponsiveScale(0.9);
      else setResponsiveScale(1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const isControlled = open !== undefined;
  const isOpen = isControlled ? Boolean(open) : internalOpen;

  const entries = useMemo(() => {
    const custom = Children.toArray(children).filter(isValidElement);
    const source = custom.length ? custom : items?.length ? items : DEFAULT_ITEMS;
    return source.slice(0, MAX_ITEMS);
  }, [children, items]);
  const count = entries.length;

  const scale = Math.max(0.45, (Number(size) || 1) * responsiveScale);
  const g = measureEnvelope(scale, cornerRadius);

  const setOpen = useCallback(
    (next) => {
      const value = typeof next === 'function' ? next(isOpen) : next;
      if (!isControlled) setInternalOpen(value);
      if (value !== isOpen) onOpenChange?.(value);
    },
    [isControlled, isOpen, onOpenChange]
  );

  const setOpenRef = useRef(setOpen);
  setOpenRef.current = setOpen;

  const rgb = parseColor(color);
  const paper = parseColor(paperColor);

  const settingsRef = useRef(null);
  settingsRef.current = {
    open: isOpen,
    layout,
    openOn,
    peek,
    zoomOnClick,
    closeOnOutsideClick,
    onItemClick,
    tilt: clamp(tilt, 0, 1.5),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3),
    count,
    entries,
    g,
    depth: Math.round(Math.max(g.w, g.h) * 5),
  };

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const reduce =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const spring = (value) => ({ value, velocity: 0 });
    const state = {
      raf: 0,
      last: 0,
      ready: false,
      hovered: false,
      pressed: false,
      pointerX: 0,
      pointerY: 0,
      hoveredItem: -1,
      flap: spring(0),
      flapStretch: spring(1),
      rx: spring(0),
      ry: spring(0),
      squash: spring(1),
      items: [],
      focus: -1,
    };

    const ensureItems = (n) => {
      while (state.items.length < n) {
        state.items.push({
          x: spring(0),
          y: spring(0),
          z: spring(0),
          r: spring(0),
          ry: spring(0),
          s: spring(0.72),
          hover: spring(0),
          alpha: spring(0),
          rank: 0,
          fresh: true,
        });
      }
      if (state.items.length > n) {
        state.items.length = n;
        if (state.focus >= n) state.focus = -1;
      }
    };

    const integrate = (item, target, omega, zeta, dt) => {
      const k = omega * omega;
      const d = 2 * zeta * omega;
      const steps = Math.max(1, Math.ceil(dt / STEP));
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        item.velocity += (k * (target - item.value) - d * item.velocity) * step;
        item.value += item.velocity * step;
      }
      return (
        Math.abs(target - item.value) > 0.008 || Math.abs(item.velocity) > 0.008
      );
    };

    const snap = (item, value) => {
      item.value = value;
      item.velocity = 0;
    };

    const write = () => {
      const s = settingsRef.current;
      const { w, h, flapH, docW, docH, scale: sc } = s.g;
      const pivotX = w / 2;
      const pivotY = h / 2;
      const theta = state.flap.value;
      const openRatio = clamp(-theta / 166, 0, 1);
      const opened = theta < -82;

      const desk = chain(
        move(pivotX, pivotY),
        turnX(state.rx.value),
        turnY(state.ry.value),
        stretch(state.squash.value, state.squash.value),
        move(-pivotX, -pivotY)
      );

      // Opened envelope stays at bottom layer; cards sit in front layer
      const backMatrix = chain(desk, move(0, 0, opened ? -24 * sc : -6 * sc));
      const pocketMatrix = chain(desk, move(0, 0, opened ? -20 * sc : 2 * sc));

      const stretchY = state.flapStretch.value;
      const stretchX = 1 + (stretchY - 1) * 0.42;
      const flapMatrix = chain(
        desk,
        move(0, 0, opened ? -22 * sc : 8 * sc),
        turnX(theta),
        stretch(stretchX, stretchY)
      );

      if (backRef.current) {
        backRef.current.style.transform = toCss(backMatrix);
        backRef.current.style.zIndex = opened ? '2' : '4';
      }
      if (pocketRef.current) {
        pocketRef.current.style.transform = toCss(pocketMatrix);
        pocketRef.current.style.zIndex = opened ? '3' : '8';
      }
      if (flapRef.current) {
        flapRef.current.style.transform = toCss(flapMatrix);
        flapRef.current.style.zIndex = opened ? '1' : '16';
      }
      if (sealRef.current) {
        const sealVis = clamp(1 - openRatio * 2.2, 0, 1);
        sealRef.current.style.opacity = String(sealVis);
        sealRef.current.style.visibility = sealVis <= 0.01 ? 'hidden' : 'visible';
        sealRef.current.style.pointerEvents = openRatio > 0.2 ? 'none' : 'auto';
        sealRef.current.style.transform = `translate(-50%, -50%) scale(${(
          1 -
          openRatio * 0.25
        ).toFixed(3)})`;
      }
      if (groundRef.current) {
        groundRef.current.style.transform = toCss(chain(desk, move(0, h)));
        groundRef.current.style.zIndex = '0';
      }

      const envelopeIsOpen = settingsRef.current.open;
      state.items.forEach((item, index) => {
        const node = itemRefs.current[index];
        if (!node) return;

        const z = (opened ? 32 * sc : 0) + item.z.value + item.hover.value * 20 * sc;
        const matrix = chain(
          desk,
          move(item.x.value, item.y.value, z),
          turnY(item.ry.value),
          turnZ(item.r.value),
          stretch(item.s.value, item.s.value),
          move(-docW / 2, -docH / 2)
        );

        const vis = clamp(item.alpha.value, 0, 1);
        const showCards = envelopeIsOpen || vis > 0.015;

        node.style.transform = toCss(matrix);
        node.style.opacity = showCards ? vis.toFixed(3) : '0';
        node.style.visibility = showCards ? 'visible' : 'hidden';
        node.style.pointerEvents = envelopeIsOpen ? 'auto' : 'none';
        node.style.zIndex =
          state.focus === index
            ? '60'
            : String(25 + (s.count - item.rank) + (state.hoveredItem === index ? 8 : 0));
        node.style.setProperty(
          '--envelope-lift',
          clamp(item.hover.value, 0, 2.2).toFixed(3)
        );
      });
    };

    const frame = (now) => {
      state.raf = 0;
      const s = settingsRef.current;
      const { g: geometry } = s;
      ensureItems(s.count);
      const dt = state.last ? Math.min(0.05, (now - state.last) / 1000) : 1 / 60;
      state.last = now;
      const zeta = reduce ? 1 : 1 - 0.68 * s.bounce;
      const flapOmega = TAU * 1.8 * s.speed;
      const cardOmega = TAU * 2.05 * s.speed;
      const soft = TAU * 1.5 * s.speed;

      const isOpened = s.open;
      const flapTarget = isOpened
        ? FLAP_ANGLES.open
        : s.peek && state.hovered
        ? FLAP_ANGLES.peek
        : FLAP_ANGLES.rest;
      const stretchTarget = isOpened ? 1.24 : 1;

      if (!state.ready) {
        state.ready = true;
        snap(state.flap, flapTarget);
        snap(state.flapStretch, stretchTarget);
        state.items.forEach((item, rank) => {
          item.rank = rank;
          const slot = placeCard(rank, s.count, isOpened, s.layout, geometry);
          snap(item.x, slot.x);
          snap(item.y, slot.y);
          snap(item.z, slot.z);
          snap(item.r, slot.r);
          snap(item.ry, slot.ry);
          snap(item.s, slot.s);
          snap(item.alpha, slot.alpha);
          snap(item.hover, 0);
          item.fresh = false;
        });
      }

      let busy = false;
      busy = integrate(state.flap, flapTarget, flapOmega, zeta, dt) || busy;
      busy =
        integrate(state.flapStretch, stretchTarget, flapOmega * 0.9, zeta, dt) ||
        busy;

      const engaged = state.hovered && !reduce;
      busy =
        integrate(state.rx, engaged ? -state.pointerY * 6 * s.tilt : 0, soft, 1, dt) ||
        busy;
      busy =
        integrate(state.ry, engaged ? state.pointerX * 8 * s.tilt : 0, soft, 1, dt) ||
        busy;
      busy =
        integrate(state.squash, state.pressed ? 0.982 : 1, TAU * 3.2, 0.6, dt) ||
        busy;

      const focusScale = clamp((geometry.h * 1.2) / geometry.docH, 1.1, 1.9);
      const focusY = geometry.h * 0.25;

      state.items.forEach((item, index) => {
        item.rank = index;
        if (item.fresh) {
          const initSlot = placeCard(index, s.count, isOpened, s.layout, geometry);
          snap(item.x, initSlot.x);
          snap(item.y, initSlot.y);
          snap(item.s, initSlot.s);
          snap(item.alpha, initSlot.alpha);
          item.fresh = false;
        }

        let target;
        if (state.focus === index && isOpened) {
          target = {
            x: geometry.w / 2,
            y: focusY,
            z: 36 * geometry.scale,
            r: 0,
            ry: 0,
            s: focusScale,
            alpha: 1,
          };
        } else {
          target = placeCard(index, s.count, isOpened, s.layout, geometry);
        }

        const liftTarget =
          isOpened && (state.focus === index || state.hoveredItem === index)
            ? 1.1
            : 0;

        busy = integrate(item.x, target.x, cardOmega, zeta, dt) || busy;
        busy = integrate(item.y, target.y, cardOmega, zeta, dt) || busy;
        busy = integrate(item.z, target.z, cardOmega, zeta, dt) || busy;
        busy = integrate(item.r, target.r, cardOmega, zeta, dt) || busy;
        busy = integrate(item.ry, target.ry, cardOmega, zeta, dt) || busy;
        busy = integrate(item.s, target.s, cardOmega, zeta, dt) || busy;
        busy = integrate(item.hover, liftTarget, cardOmega, zeta, dt) || busy;
        busy =
          integrate(item.alpha, target.alpha, TAU * (isOpened ? 2.4 : 3.4) * s.speed, 1, dt) ||
          busy;
      });

      write();
      if (busy) state.raf = requestAnimationFrame(frame);
      else state.last = 0;
    };

    const wake = () => {
      if (!state.raf) state.raf = requestAnimationFrame(frame);
    };

    const onMove = (event) => {
      if (event.pointerType === 'touch') return;
      const box = root.getBoundingClientRect();
      state.pointerX = clamp(((event.clientX - box.left) / box.width) * 2 - 1, -1.5, 1.5);
      state.pointerY = clamp(((event.clientY - box.top) / box.height) * 2 - 1, -1.5, 1.5);
      const target = event.target.closest?.('[data-envelope-item]');
      state.hoveredItem =
        target && root.contains(target)
          ? Number(target.getAttribute('data-envelope-item'))
          : -1;
      if (!state.hovered) {
        state.hovered = true;
        if (settingsRef.current.openOn === 'hover') setOpenRef.current(true);
      }
      wake();
    };

    const onLeave = (event) => {
      if (event.pointerType === 'touch') return;
      state.hovered = false;
      state.pressed = false;
      state.hoveredItem = -1;
      if (settingsRef.current.openOn === 'hover') setOpenRef.current(false);
      wake();
    };

    const onDown = (event) => {
      if (event.button > 0) return;
      state.pressed = true;
      wake();
    };

    const onUp = () => {
      state.pressed = false;
      wake();
    };

    const onDocumentDown = (event) => {
      if (root.contains(event.target)) return;
      const s = settingsRef.current;
      if (state.focus >= 0) {
        state.focus = -1;
        wake();
      }
      if (s.open && s.closeOnOutsideClick) setOpenRef.current(false);
    };

    const onKey = (event) => {
      if (event.key !== 'Escape') return;
      if (state.focus >= 0) {
        state.focus = -1;
        wake();
        return;
      }
      const s = settingsRef.current;
      if (s.open && s.closeOnOutsideClick) setOpenRef.current(false);
    };

    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    document.addEventListener('pointerdown', onDocumentDown);
    document.addEventListener('keydown', onKey);

    engineRef.current = {
      wake,
      select: (index) => {
        const s = settingsRef.current;
        if (!s.open) return;
        if (s.zoomOnClick) state.focus = state.focus === index ? -1 : index;
        s.onItemClick?.(s.entries[index], index);
        wake();
      },
      blur: () => {
        if (state.focus < 0) return false;
        state.focus = -1;
        wake();
        return true;
      },
    };
    wake();

    return () => {
      cancelAnimationFrame(state.raf);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.removeEventListener('pointerdown', onDocumentDown);
      document.removeEventListener('keydown', onKey);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.wake();
  });

  const toggleEnvelope = (event) => {
    event?.stopPropagation?.();
    if (engineRef.current?.blur()) return;
    if (openOn === 'hover') return;
    setOpen(!isOpen);
  };

  const onItemActivate = (event, index) => {
    if (!isOpen) return;
    event.stopPropagation();
    engineRef.current?.select(index);
  };

  const vars = {
    '--envelope-rgb': rgb.join(', '),
    '--envelope-base': rgbString(rgb),
    '--envelope-paper': rgbString(paper),
    '--envelope-w': `${g.w}px`,
    '--envelope-h': `${g.h}px`,
    '--envelope-flap-h': `${g.flapH}px`,
    '--envelope-r': `${g.r}px`,
    '--envelope-doc-w': `${g.docW}px`,
    '--envelope-doc-h': `${g.docH}px`,
    '--envelope-depth': `${settingsRef.current.depth}px`,
    '--envelope-scale': scale,
    ...style,
  };

  return (
    <div
      ref={rootRef}
      className={`envelope-root${className ? ` ${className}` : ''}`}
      data-open={isOpen ? '' : undefined}
      style={vars}
    >
      <div
        className="envelope-stage"
        role="button"
        tabIndex={0}
        aria-expanded={isOpen}
        aria-label={label ? `${label} envelope` : 'Vision envelope'}
        onClick={toggleEnvelope}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            toggleEnvelope(event);
          }
        }}
      >
        <span ref={groundRef} className="envelope-layer envelope-ground" aria-hidden="true" />

        {/* Opaque Back Layer of Envelope (Stays at bottom layer when open) */}
        <div ref={backRef} className="envelope-layer envelope-back" aria-hidden="true">
          <div className="envelope-back-paper" />
        </div>

        {/* Vision Cards (Hidden until seal click, then pop up in front layer) */}
        {entries.map((item, index) => (
          <div
            key={isValidElement(item) && item.key != null ? item.key : index}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            className="envelope-layer envelope-card-slot"
            data-envelope-item={index}
            role={isOpen ? 'button' : undefined}
            tabIndex={isOpen ? 0 : -1}
            onClick={(event) => onItemActivate(event, index)}
            onKeyDown={(event) => {
              if (!isOpen || (event.key !== 'Enter' && event.key !== ' ')) return;
              event.preventDefault();
              event.stopPropagation();
              engineRef.current?.select(index);
            }}
          >
            {renderItem(item)}
          </div>
        ))}

        {/* Opaque Front Lower Pocket of Envelope */}
        <div ref={pocketRef} className="envelope-layer envelope-pocket" aria-hidden="true">
          <svg
            className="envelope-pocket-svg"
            viewBox={`0 0 ${g.w} ${g.h}`}
            preserveAspectRatio="none"
          >
            <polygon
              points={`0,${g.h * 0.14} ${g.w * 0.5},${g.h * 0.62} 0,${g.h}`}
              className="envelope-side-fold-left"
            />
            <polygon
              points={`${g.w},${g.h * 0.14} ${g.w * 0.5},${g.h * 0.62} ${g.w},${g.h}`}
              className="envelope-side-fold-right"
            />
            <polygon
              points={`0,${g.h} ${g.w * 0.5},${g.h * 0.55} ${g.w},${g.h}`}
              className="envelope-bottom-pocket"
            />
          </svg>
        </div>

        {/* Upper Triangular Flap + CSEA Seal */}
        <div ref={flapRef} className="envelope-layer envelope-top-flap-wrap">
          <svg
            className="envelope-top-flap-svg"
            viewBox={`0 0 ${g.w} ${g.flapH}`}
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <polygon
              points={`0.7,0.7 ${g.w - 0.7},0.7 ${g.w * 0.5},${g.flapH - 0.7}`}
              className="envelope-top-triangle"
            />
          </svg>

          <button
            ref={sealRef}
            type="button"
            className="envelope-csea-seal"
            onClick={toggleEnvelope}
            aria-label="Tap CSEA seal to open envelope"
          >
            <span className="envelope-seal-ring">
              <img
                src={sealLogo}
                alt={sealAlt}
                className="envelope-seal-logo"
                draggable={false}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Envelope;