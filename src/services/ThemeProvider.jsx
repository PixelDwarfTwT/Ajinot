import { useEffect, useState } from 'react';
import { ThemeContext } from './themeContext.js';

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => (
    document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
  ));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0E0E0C' : '#F3F2ED',
    );

    try {
      window.localStorage.setItem('ajinot-theme', theme);
    } catch {
      // The current choice still works when browser storage is unavailable.
    }
  }, [theme]);

  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}
