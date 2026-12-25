import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';

export const themes = ['Системная', 'Светлая', 'Тёмная'] as const;
type Theme = typeof themes[number];
const storageKey = 'uniflow.theme';

const ThemeContext = createContext<{
  theme: Theme;
  dark: boolean;
  setTheme: (theme: Theme) => void;
} | null>(null);

function readTheme(): Theme {
  try {
    const saved = localStorage.getItem(storageKey);
    return themes.find(option => option === saved) ?? 'Системная';
  } catch {
    return 'Системная';
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, selectTheme] = useState(readTheme);
  const [media] = useState(() => window.matchMedia('(prefers-color-scheme: dark)'));
  const [systemDark, setSystemDark] = useState(media.matches);
  const dark = theme === 'Тёмная' || (theme === 'Системная' && systemDark);

  useLayoutEffect(() => {
    const update = () => setSystemDark(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, [media]);

  useLayoutEffect(() => {
    document.documentElement.dataset.ufTheme = dark ? 'dark' : 'light';
  }, [dark]);

  function setTheme(option: Theme) {
    selectTheme(option);
    try {
      localStorage.setItem(storageKey, option);
    } catch {
      // Restricted WebViews can still use the chosen theme for this session.
    }
  }

  return <ThemeContext.Provider value={{ theme, dark, setTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme requires ThemeProvider');
  return context;
}
