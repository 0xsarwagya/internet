"use client";

import { useSyncExternalStore } from "react";

import { THEME_KEY } from "@/lib/theme";

type Theme = "light" | "dark";

const DARK_QUERY = "(prefers-color-scheme: dark)";

function readTheme(): Theme {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function subscribeToTheme(onChange: () => void) {
  const system = matchMedia(DARK_QUERY);
  const observer = new MutationObserver(onChange);
  system.addEventListener("change", onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => {
    system.removeEventListener("change", onChange);
    observer.disconnect();
  };
}

function chooseTheme(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch (error) {
    console.info("Theme kept for this page only", { reason: String(error) });
  }
}

/** Follows the system until someone chooses. Absent without JavaScript, where it could do nothing. */
export function ThemeSwitch() {
  const theme = useSyncExternalStore<Theme | null>(subscribeToTheme, readTheme, () => null);
  if (!theme) return null;
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="footer-link" onClick={() => chooseTheme(nextTheme)}>
      {nextTheme === "light" ? "Light" : "Dark"} theme
    </button>
  );
}
