import { createContext, useContext, useEffect, useState } from 'react';

const ThemeContext = createContext(null);

const VALID_THEMES = ['light', 'dark'];
const VALID_ACCENTS = ['iris', 'chrome', 'amber'];

function readPref(key, allowed, fallback) {
  try {
    const val = localStorage.getItem(key);
    return allowed.includes(val) ? val : fallback;
  } catch {
    return fallback;
  }
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => readPref('settlehub_theme', VALID_THEMES, 'light'));
  const [accent, setAccent] = useState(() => readPref('settlehub_accent', VALID_ACCENTS, 'iris'));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('settlehub_theme', theme); } catch { /* Storage disabled */ }
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('data-accent', accent);
    try { localStorage.setItem('settlehub_accent', accent); } catch { /* Storage disabled */ }
  }, [accent]);

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme, accent, setAccent }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
