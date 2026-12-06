import { useEffect, useState } from "react";

export const themes = ["system", "light", "dark"] as const;
export type Theme = (typeof themes)[number];

// index.html applies the saved theme before the app loads, so the page does
// not flash light. Keep the key and the logic there in sync with this file.
const storageKey = "jobservatory.theme";
const darkQuery = "(prefers-color-scheme: dark)";

export function isTheme(value: unknown): value is Theme {
  return themes.some((theme) => theme === value);
}

function applyTheme(theme: Theme) {
  const dark =
    theme === "dark" || (theme === "system" && matchMedia(darkQuery).matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem(storageKey);
    return isTheme(stored) ? stored : "system";
  });

  useEffect(() => {
    applyTheme(theme);
    const media = matchMedia(darkQuery);
    const onChange = () => applyTheme(theme);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  return {
    theme,
    setTheme: (next: Theme) => {
      localStorage.setItem(storageKey, next);
      setTheme(next);
    },
  };
}
