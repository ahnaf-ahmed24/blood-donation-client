"use client";

import { useLayoutEffect, useSyncExternalStore } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import {
  DARK_THEME,
  LIGHT_THEME,
  THEME_STORAGE_KEY,
  applyTheme,
  readTheme,
} from "@/lib/theme";

/**
 * Re-reads `data-theme` on <html> so every instance of the toggle stays in
 * sync, no matter which one the visitor used.
 */
function subscribe(onStoreChange: () => void) {
  const observer = new MutationObserver(onStoreChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  return readTheme();
}

function getServerSnapshot() {
  return LIGHT_THEME;
}

interface Props {
  /** Extra classes for the button (size, ghost/square…). */
  className?: string;
  /** Render a text label next to the icon (used in the sidebar footer). */
  showLabel?: boolean;
}

/**
 * Light / dark switch. The palette itself lives on `<html data-theme>`; this
 * button only flips it and persists the choice.
 */
export default function ThemeToggle({ className = "", showLabel = false }: Props) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const isDark = theme === DARK_THEME;

  // React's dev-only Strict Mode remount resets <html> to the attributes it
  // manages from JSX, dropping the one the init script set. Re-applying here
  // is a no-op in production.
  useLayoutEffect(() => {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === DARK_THEME || stored === LIGHT_THEME) {
      document.documentElement.setAttribute("data-theme", stored);
    }
  }, []);

  function toggle() {
    applyTheme(isDark ? LIGHT_THEME : DARK_THEME);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={`btn btn-ghost ${showLabel ? "btn-sm gap-2" : "btn-square btn-sm"} ${className}`}
    >
      {isDark ? (
        <FiSun size={18} aria-hidden />
      ) : (
        <FiMoon size={18} aria-hidden />
      )}
      {showLabel && (
        <span className="text-sm font-medium">
          {isDark ? "Light mode" : "Dark mode"}
        </span>
      )}
    </button>
  );
}
