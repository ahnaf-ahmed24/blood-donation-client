"use client";

import { useId, useState, type ChangeEvent, type ReactNode } from "react";
import { FiEye, FiEyeOff, FiLock } from "react-icons/fi";

interface PasswordInputProps {
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  minLength?: number;
  disabled?: boolean;
  /** Extra classes applied to the <input> itself. */
  className?: string;
}

/**
 * Password field with a show/hide eye toggle.
 *
 * Keeps the auth pages' shared look: lock icon on the left, toggle button on
 * the right (the input gets matching right padding so text never slides
 * under the button). The toggle is `type="button"` so it never submits the
 * surrounding form.
 */
export default function PasswordInput({
  label,
  value,
  onChange,
  placeholder,
  autoComplete = "current-password",
  required = false,
  minLength,
  disabled = false,
  className = "",
}: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChange(event.target.value);
  }

  return (
    <label className="form-control" htmlFor={inputId}>
      <span className="label-text mb-1.5 font-medium">{label}</span>
      <span className="relative block">
        <FiLock
          aria-hidden
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-base-content/40"
        />
        <input
          id={inputId}
          type={visible ? "text" : "password"}
          required={required}
          minLength={minLength}
          disabled={disabled}
          autoComplete={autoComplete}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          className={`input input-bordered w-full pl-10 pr-11 ${className}`}
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          tabIndex={0}
          className="btn btn-ghost btn-xs absolute right-1.5 top-1/2 -translate-y-1/2 px-1.5 text-base-content/55 hover:text-base-content"
        >
          {visible ? (
            <FiEyeOff aria-hidden className="h-4 w-4" />
          ) : (
            <FiEye aria-hidden className="h-4 w-4" />
          )}
        </button>
      </span>
    </label>
  );
}
