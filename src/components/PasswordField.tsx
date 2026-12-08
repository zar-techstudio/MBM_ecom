"use client";

import { useState } from "react";

/** The ERP's rule (STOREFRONT_API.md, passwords): 8 to 72 characters; numbers only needs 12. */
export function passwordProblem(pw: string): string | null {
  if (pw.length < 8) return "Use at least 8 characters.";
  if (pw.length > 72) return "Use at most 72 characters.";
  if (/^\d+$/.test(pw) && pw.length < 12) return "A password of only numbers needs at least 12.";
  return null;
}

export const PASSWORD_RULE = "At least 8 characters (only numbers: at least 12).";

/** A password box with Show / Hide, so a shopper on a phone can check what they typed. */
export function PasswordField({
  label,
  value,
  onChange,
  autoComplete,
  hint,
  autoFocus,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  autoComplete: "current-password" | "new-password";
  hint?: string;
  autoFocus?: boolean;
}) {
  const [shown, setShown] = useState(false);
  return (
    <label className="field">
      <span>{label}</span>
      <span className="field-pw">
        <input
          type={shown ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value.slice(0, 72))}
          autoComplete={autoComplete}
          autoCapitalize="none"
          spellCheck={false}
          placeholder={label}
          autoFocus={autoFocus}
        />
        <button type="button" onClick={() => setShown(!shown)} aria-pressed={shown} aria-label={shown ? "Hide password" : "Show password"}>
          {shown ? "Hide" : "Show"}
        </button>
      </span>
      {hint ? <small className="field-hint">{hint}</small> : null}
    </label>
  );
}
