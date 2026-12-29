'use client';
// OptionWheel from React Bits (reactbits.dev), adapted for this site:
// - the page's scroll position turns the wheel through `turn()`, so it never blocks page scrolling
// - clicks, arrow keys and mouse drags are passed to `onNavigate`, which scrolls the page to match

import { useCallback, useEffect, useId, useImperativeHandle, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type Ref } from 'react';
import './OptionWheel.css';

export interface OptionWheelHandle { turn: (position: number) => void }
export interface OptionWheelProps {
  ref?: Ref<OptionWheelHandle>;
  items: string[];
  label?: string;
  onChange?: (index: number) => void;
  onNavigate: (position: number, instant: boolean) => void;
  textColor?: string;
  activeColor?: string;
  fontSize?: number;
  spacing?: number;
  curve?: number;
  tilt?: number;
  blur?: number;
  fade?: number;
  minOpacity?: number;
  smoothing?: number;
  inset?: number;
  className?: string;
}

const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max);

const OptionWheel = ({
  ref, items, label = 'Options', onChange, onNavigate, textColor = '#a6a6a6', activeColor = '#ffffff', fontSize = 3, spacing = 1.4,
  curve = 1, tilt = 6, blur = 2, fade = 0.25, minOpacity = 0.05, smoothing = 200, inset = 80, className = ''
}: OptionWheelProps) => {
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const posRef = useRef(0);
  const targetRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const lastRef = useRef(0);
  const selectedRef = useRef(0);
  const dragRef = useRef<{ y: number; start: number; id: number } | null>(null);
  const movedRef = useRef(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const uid = useId();

  const cfg = { count: items.length, rowRem: fontSize * spacing, curve, tilt, blur, fade, minOpacity, smoothing, onChange, onNavigate };
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const rowPx = () => Math.max(cfgRef.current.rowRem * (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16), 1);

  // One loop eases the wheel toward its target, frame-rate independent, and lays every option out along the curve
  const runFrame = useCallback((now: number) => {
    const c = cfgRef.current;
    const dt = Math.min((now - lastRef.current) / 1000, 0.05);
    lastRef.current = now;
    const target = targetRef.current;
    let next = posRef.current + (target - posRef.current) * (1 - Math.exp(-dt / (Math.max(c.smoothing, 1) / 1000)));
    const settled = Math.abs(target - next) < 0.001;
    if (settled) next = target;
    posRef.current = next;

    const row = rowPx();
    const tiltRad = (c.tilt * Math.PI) / 180;
    const R = tiltRad > 0.0005 ? row / tiltRad : 0;
    for (let i = 0; i < c.count; i++) {
      const el = itemRefs.current[i];
      if (!el) continue;
      // Options wrap around, so there are always neighbours above and below the middle one
      let d = (((i - next) % c.count) + c.count) % c.count;
      if (d > c.count / 2) d -= c.count;
      const dist = Math.abs(d);
      let x = 0, y = d * row, rot = 0;
      if (R > 0) {
        const ang = clamp(d * tiltRad, -Math.PI / 2, Math.PI / 2);
        y = R * Math.sin(ang);
        x = -R * (1 - Math.cos(ang)) * c.curve;
        rot = (ang * 180) / Math.PI;
      }
      el.style.transform = `translate(${x.toFixed(2)}px, calc(${y.toFixed(2)}px - 50%)) rotate(${rot.toFixed(3)}deg)`;
      el.style.opacity = String(Math.max(c.minOpacity, 1 - dist * c.fade) * clamp((c.count / 2 - dist) * 1.5, 0, 1));
      el.style.filter = c.blur > 0 ? `blur(${(dist * c.blur).toFixed(2)}px)` : 'none';
      el.style.setProperty('--ow-p', Math.max(0, 1 - Math.min(dist, 1)).toFixed(4));
    }
    rafRef.current = settled ? null : requestAnimationFrame(runFrame);
  }, []);

  const turn = useCallback((position: number) => {
    const c = cfgRef.current;
    targetRef.current = clamp(position, 0, Math.max(c.count - 1, 0));
    const idx = Math.round(targetRef.current);
    if (idx !== selectedRef.current) {
      selectedRef.current = idx;
      setSelectedIndex(idx);
      c.onChange?.(idx);
    }
    if (rafRef.current == null) {
      lastRef.current = performance.now();
      rafRef.current = requestAnimationFrame(runFrame);
    }
  }, [runFrame]);
  useImperativeHandle(ref, () => ({ turn }), [turn]);

  useEffect(() => {
    turn(targetRef.current);
    return () => { if (rafRef.current != null) cancelAnimationFrame(rafRef.current); rafRef.current = null; };
  }, [turn, items, fontSize, spacing, curve, tilt, blur, fade, minOpacity]);

  const go = (position: number, instant = false) => cfgRef.current.onNavigate(clamp(position, 0, cfgRef.current.count - 1), instant);

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    movedRef.current = false;
    if (e.pointerType !== 'mouse') return; // a finger scrolls the page, which turns the wheel
    dragRef.current = { y: e.clientY, start: targetRef.current, id: e.pointerId };
    setIsDragging(true);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dy = e.clientY - drag.y;
    if (!movedRef.current && Math.abs(dy) > 4) {
      movedRef.current = true;
      rootRef.current?.setPointerCapture(drag.id);
    }
    if (movedRef.current) go(drag.start - dy / rowPx(), true);
  };
  const onPointerEnd = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    setIsDragging(false);
    if (movedRef.current) go(Math.round(targetRef.current));
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 }[e.key];
    const next = selectedRef.current + (step ?? 0);
    if (!step || next < 0 || next >= items.length) return; // at the ends, arrow keys scroll the page again
    e.preventDefault();
    go(next);
  };

  return (
    <div
      ref={rootRef}
      role="listbox"
      tabIndex={0}
      aria-label={label}
      aria-activedescendant={`${uid}-${selectedIndex}`}
      className={`option-wheel${isDragging ? ' option-wheel--dragging' : ''} ${className}`.trim()}
      style={{ '--ow-text-color': textColor, '--ow-active-color': activeColor, '--ow-font-size': `${fontSize}rem`, '--ow-inset': `${inset}px` } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onKeyDown={onKeyDown}
    >
      {items.map((text, i) => (
        <div key={text} id={`${uid}-${i}`} ref={el => { itemRefs.current[i] = el; }} role="option" aria-selected={selectedIndex === i} className="option-wheel__item" onClick={() => { if (!movedRef.current) go(i); }}>
          {text}
        </div>
      ))}
    </div>
  );
};

export default OptionWheel;
