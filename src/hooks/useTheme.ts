import { useEffect } from 'react';

export function useTheme() {
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
    try {
      localStorage.setItem('theme', 'light');
    } catch {}

    const themeMetaTags = document.querySelectorAll('meta[name="theme-color"]');
    if (themeMetaTags.length > 0) {
      themeMetaTags.forEach((meta) => meta.setAttribute('content', '#FFFFFF'));
    }
  }, []);

  return { isDark: false, toggleTheme: () => {} };
}
