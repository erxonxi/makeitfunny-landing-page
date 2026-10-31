"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
  useRef,
  useState,
} from "react";
import s from "./studio.module.css";

type Props = {
  label: string;
  /** What screen readers hear, when the short label isn't enough. */
  name?: string;
  value: number;
  defaultValue: number;
  onChange(value: number): void;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
};

const percent = (min: number, max: number) => (v: number) =>
  `${Math.round(((v - min) / (max - min)) * 100)}%`;

/**
 * A synth knob: drag up or right to turn it up (Shift for fine moves), arrow
 * keys, double click to reset. The label shows the value while you touch it.
 * On touch screens an up-down swipe scrolls the page (touch-action: pan-y),
 * so a finger turns the knob sideways.
 */
export default function Knob({
  label,
  name,
  value,
  defaultValue,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  format,
}: Props) {
  const [active, setActive] = useState(false);
  const drag = useRef<{ x: number; y: number; value: number } | null>(null);
  const span = max - min;
  const fraction = (value - min) / span;
  const show = format ?? percent(min, max);

  const set = (v: number) => {
    const snapped = Math.round((Math.min(max, Math.max(min, v)) - min) / step);
    const next = Number((min + snapped * step).toFixed(4));
    if (next !== value) onChange(next);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.focus({ preventScroll: true });
    drag.current = { x: e.clientX, y: e.clientY, value };
    setActive(true);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return;
    const pixels = e.shiftKey ? 600 : 160;
    const moved = e.clientX - drag.current.x + drag.current.y - e.clientY;
    set(drag.current.value + (moved / pixels) * span);
  };

  const end = () => {
    drag.current = null;
    setActive(false);
  };

  // The browser took the touch to scroll: undo the few pixels it moved first.
  const cancel = () => {
    if (drag.current && drag.current.value !== value)
      onChange(drag.current.value);
    end();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const fine = Math.max(step, span / 100);
    const coarse = span / 10;
    const moves: Record<string, number> = {
      ArrowUp: value + fine,
      ArrowRight: value + fine,
      ArrowDown: value - fine,
      ArrowLeft: value - fine,
      PageUp: value + coarse,
      PageDown: value - coarse,
      Home: min,
      End: max,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    set(moves[e.key]);
  };

  return (
    <div className={s.knob} data-active={active || undefined}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={name ?? label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={show(value)}
        className={s.dial}
        style={
          {
            "--p": fraction,
            "--a": `${-135 + fraction * 270}deg`,
          } as CSSProperties
        }
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={cancel}
        onKeyDown={onKeyDown}
        onDoubleClick={() => onChange(defaultValue)}
      >
        <span className={s.cap} aria-hidden="true" />
      </div>
      <span className={s.knobText} aria-hidden="true">
        <span className={s.knobName}>{label}</span>
        <span className={s.knobValue}>{show(value)}</span>
      </span>
    </div>
  );
}
