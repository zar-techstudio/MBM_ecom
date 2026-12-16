"use client";

import { forwardRef } from "react";
import "./code-input.css";

export type CodeState = "typing" | "checking" | "wrong" | "right";

/**
 * The one-time code as two pills of three (owner's reference reel, 16 Dec 2026): maroon ink fills
 * each pill as the digits come, the pills join with a gold shimmer while the code is checked, a wrong
 * code drains the ink with a red "!" and a shake, a right one bends the pill into a tick that turns
 * green. One real input lies over it all, so typing, pasting and the phone's code autofill work as
 * before. "Reduce motion" keeps the looks without the movement (code-input.css).
 */
export const CodeInput = forwardRef<HTMLInputElement, {
  value: string;
  onChange: (v: string) => void;
  state: CodeState;
  label: string;
  length?: number;
}>(function CodeInput({ value, onChange, state, label, length = 6 }, ref) {
  const half = Math.ceil(length / 2);
  const pill = (from: number, to: number, side: "a" | "b") => {
    const filled = Math.max(0, Math.min(value.length, to) - from);
    return (
      <span className={`otp-pill is-${side}`}>
        <span className="otp-ink" style={{ width: filled ? `${(filled / (to - from)) * 100}%` : 0 }} />
        {Array.from({ length: to - from }, (_, i) => {
          const at = from + i;
          const d = value[at];
          return (
            <span key={at} className={`otp-slot${d ? " is-on" : ""}${at === value.length && state === "typing" ? " is-next" : ""}`}>
              {d ?? <i />}
            </span>
          );
        })}
      </span>
    );
  };
  return (
    <div className={`otp is-${state}`}>
      <input
        ref={ref}
        className="otp-real"
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        aria-label={label}
        value={value}
        maxLength={length}
        readOnly={state === "checking" || state === "right"}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, length))}
      />
      <span className="otp-pills" aria-hidden="true">
        {pill(0, half, "a")}
        <span className="otp-sep" />
        {pill(half, length, "b")}
      </span>
      <svg className="otp-tick" viewBox="0 0 96 96" aria-hidden="true">
        <circle cx="48" cy="48" r="44" />
        <path d="M27 50l14 14 29-31" />
      </svg>
    </div>
  );
});
