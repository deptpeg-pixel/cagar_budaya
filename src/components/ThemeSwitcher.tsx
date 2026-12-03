"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

export type ThemeMode = "light" | "dark" | "system";

type ResolvedTheme = "light" | "dark";

const THEME_STORAGE_KEY = "cagar_budaya_theme_mode";
const THEME_CHANGE_EVENT = "cagar-budaya-theme-change";

function resolveTheme(mode: ThemeMode): ResolvedTheme {
  if (mode === "system") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }
  return mode;
}

function getThemeMode(): ThemeMode {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === "light" || saved === "dark" || saved === "system"
    ? saved
    : "system";
}

function getThemeSnapshot(): ResolvedTheme {
  return resolveTheme(getThemeMode());
}

function subscribeToTheme(onChange: () => void) {
  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  mediaQuery.addEventListener("change", onChange);
  window.addEventListener("storage", onChange);
  window.addEventListener(THEME_CHANGE_EVENT, onChange);

  return () => {
    mediaQuery.removeEventListener("change", onChange);
    window.removeEventListener("storage", onChange);
    window.removeEventListener(THEME_CHANGE_EVENT, onChange);
  };
}

export function applyThemeToDOM(mode: ThemeMode) {
  if (typeof window === "undefined") return;

  const resolved = resolveTheme(mode);
  const root = document.documentElement;
  root.setAttribute("data-theme", resolved);
  root.setAttribute("data-theme-mode", mode);

  if (resolved === "light") {
    root.classList.add("light-theme");
    root.classList.remove("dark");
  } else {
    root.classList.remove("light-theme");
    root.classList.add("dark");
  }
}

export function ThemeSwitcher() {
  const resolvedTheme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    () => null
  );

  useEffect(() => {
    applyThemeToDOM(getThemeMode());
  }, []);

  const handleToggle = () => {
    if (!resolvedTheme) return;
    const nextTheme = resolvedTheme === "light" ? "dark" : "light";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyThemeToDOM(nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  if (!resolvedTheme) {
    return <div aria-hidden="true" className="h-10 w-10 shrink-0" />;
  }

  const nextThemeLabel =
    resolvedTheme === "light" ? "Ganti ke tema gelap" : "Ganti ke tema terang";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={nextThemeLabel}
      aria-pressed={resolvedTheme === "light"}
      title={nextThemeLabel}
      className="ui-icon-button-quiet min-h-10 min-w-10"
    >
      {resolvedTheme === "light" ? (
        <Moon className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Sun className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}

export default ThemeSwitcher;
