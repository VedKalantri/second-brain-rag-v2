'use client';

import { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('sb_theme') || 'light';
      return savedTheme === 'dark' ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const handleThemeChange = () => {
      const updatedTheme = localStorage.getItem('sb_theme') || 'light';
      setTheme(updatedTheme === 'dark' ? 'dark' : 'light');
    };

    window.addEventListener('sb-theme-change', handleThemeChange);
    return () => window.removeEventListener('sb-theme-change', handleThemeChange);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('sb_theme', nextTheme);
    setTheme(nextTheme);
    window.dispatchEvent(new Event('sb-theme-change'));
  };

  return (
    <button
      onClick={toggleTheme}
      className="p-2 border border-near-black bg-warm-bg text-near-black hover:bg-near-black hover:text-warm-bg flex items-center justify-center transition-colors focus:border-near-black cursor-pointer"
      aria-label={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
      title={theme === 'light' ? 'Switch to Dark Theme' : 'Switch to Light Theme'}
    >
      {theme === 'light' ? (
        <Moon className="w-3.5 h-3.5 animate-fade-in" />
      ) : (
        <Sun className="w-3.5 h-3.5 animate-fade-in" />
      )}
    </button>
  );
}
