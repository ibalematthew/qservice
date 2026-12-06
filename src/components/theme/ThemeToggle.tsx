"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Theme = "light" | "dark";

const STORAGE_KEY = "qservice-theme";
const THEME_EVENT = "qservice-theme-change";

function readActiveTheme(): Theme {
  if (typeof document !== "undefined") {
    const attr = document.documentElement.dataset.theme;
    if (attr === "light" || attr === "dark") {
      return attr;
    }
  }
  if (
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function applyTheme(next: Theme) {
  document.documentElement.dataset.theme = next;
  document.documentElement.style.colorScheme = next;
}

function subscribeTheme(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const handleMediaChange = (event: MediaQueryListEvent) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "light" || saved === "dark") return;
    } catch {
      // Ignore storage errors
    }
    applyTheme(event.matches ? "dark" : "light");
    onStoreChange();
  };

  window.addEventListener(THEME_EVENT, onStoreChange);
  media.addEventListener("change", handleMediaChange);

  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
    media.removeEventListener("change", handleMediaChange);
  };
}

function getServerSnapshot(): Theme | null {
  return null;
}

/** Persistent sun/moon theme switch synced across tabs and system preference. */
export function ThemeToggle() {
  const theme = useSyncExternalStore<Theme | null>(
    subscribeTheme,
    readActiveTheme,
    getServerSnapshot
  );

  function handleToggle() {
    const current = readActiveTheme();
    const next: Theme = current === "dark" ? "light" : "dark";
    applyTheme(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage errors
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const label =
    theme === "dark"
      ? "Switch to light theme"
      : theme === "light"
        ? "Switch to dark theme"
        : "Toggle color theme";

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={label}
      title={label}
      className="qs-theme-toggle"
    >
      <Sun size={17} className="qs-icon-sun" aria-hidden="true" />
      <Moon size={17} className="qs-icon-moon" aria-hidden="true" />
    </button>
  );
}
