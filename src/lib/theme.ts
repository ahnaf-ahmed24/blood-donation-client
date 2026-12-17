/**
 * Theme plumbing.
 *
 * The palette is chosen by the `data-theme` attribute on `<html>`, which
 * daisyUI turns into CSS custom properties. The server always renders the
 * light theme so every page stays statically prerendered; the visitor's
 * stored choice (or their OS preference) is applied by THEME_INIT_SCRIPT
 * while the HTML is still parsing, before the first paint.
 */

export const LIGHT_THEME = "lifelink";
export const DARK_THEME = "lifelink-dark";
export const THEME_STORAGE_KEY = "lifelink-theme";

const stored = JSON.stringify(THEME_STORAGE_KEY);
const light = JSON.stringify(LIGHT_THEME);
const dark = JSON.stringify(DARK_THEME);

/**
 * Inline <script> body for the root layout. Kept dependency free and wrapped
 * in try/catch because localStorage throws in some privacy modes.
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${stored});if(!t){t=window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?${dark}:${light}}if(t===${dark}||t===${light})document.documentElement.setAttribute("data-theme",t)}catch(e){}})()`;

/** Writes the theme to the DOM and to localStorage so it survives reloads. */
export function applyTheme(theme: string): void {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    /* storage unavailable – the DOM attribute still applies */
  }
}

/** The theme currently on `<html>`, defaulting to the light palette. */
export function readTheme(): string {
  return document.documentElement.getAttribute("data-theme") ?? LIGHT_THEME;
}
