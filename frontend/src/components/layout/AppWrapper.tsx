'use client';

import { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import Sidebar from './Sidebar';
import CommandPalette from './CommandPalette';

export default function AppWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isOnboardingCompleted, setIsOnboardingCompleted] = useState<boolean | null>(null);
  const [mounted, setMounted] = useState(false);

  // Helper to apply theme classes
  const applyTheme = (currentTheme: 'light' | 'dark' | 'system') => {
    const root = document.documentElement;
    if (currentTheme === 'dark') {
      root.classList.add('dark');
    } else if (currentTheme === 'light') {
      root.classList.remove('dark');
    } else {
      // System resolving
      const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      if (mediaQuery.matches) {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    }
  };

  useEffect(() => {
    setTimeout(() => {
      setMounted(true);
    }, 0);
    
    // Initial Load for Auth and Theme states from localStorage
    const checkState = () => {
      const session = localStorage.getItem('sb_session');
      const onboarding = localStorage.getItem('sb_onboarding_completed') === 'true';
      const savedTheme = (localStorage.getItem('sb_theme') || 'light') as 'light' | 'dark' | 'system';

      setIsAuthenticated(!!session);
      setIsOnboardingCompleted(onboarding);
      applyTheme(savedTheme);
    };

    checkState();

    // Listeners to respond to state updates from other views
    window.addEventListener('sb-theme-change', checkState);
    window.addEventListener('sb-auth-change', checkState);

    // Watch OS system preference updates
    const systemThemeMedia = window.matchMedia('(prefers-color-scheme: dark)');
    const handleSystemThemeChange = () => {
      const currentTheme = localStorage.getItem('sb_theme') || 'light';
      if (currentTheme === 'system') {
        applyTheme('system');
      }
    };
    systemThemeMedia.addEventListener('change', handleSystemThemeChange);

    return () => {
      window.removeEventListener('sb-theme-change', checkState);
      window.removeEventListener('sb-auth-change', checkState);
      systemThemeMedia.removeEventListener('change', handleSystemThemeChange);
    };
  }, []);

  // Handle Redirection logic dynamically
  useEffect(() => {
    if (isAuthenticated === null || isOnboardingCompleted === null) return;

    if (!isAuthenticated) {
      if (pathname !== '/' && pathname !== '/login') {
        router.replace('/login');
      }
    } else {
      // User is logged in
      if (pathname === '/' || pathname === '/login') {
        router.replace('/dashboard');
      } else if (!isOnboardingCompleted && pathname !== '/onboarding') {
        router.replace('/onboarding');
      } else if (isOnboardingCompleted && pathname === '/onboarding') {
        router.replace('/dashboard');
      }
    }
  }, [isAuthenticated, isOnboardingCompleted, pathname, router]);

  // Loading gate during mounting and validation check
  if (!mounted || isAuthenticated === null || isOnboardingCompleted === null) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-warm-bg text-near-black font-mono text-xs">
        INITIALIZING CORE MODULES...
      </div>
    );
  }

  const isLandingAuthOrOnboarding = pathname === '/' || pathname === '/login' || pathname === '/onboarding';

  if (isLandingAuthOrOnboarding) {
    return (
      <div 
        key={pathname}
        className="flex-1 min-h-screen flex flex-col bg-warm-bg text-near-black animate-page-transition"
      >
        {children}
      </div>
    );
  }

  return (
    <>
      {/* Desktop Sidebar / Mobile Nav */}
      <Sidebar />
      
      {/* Global Command Search Overlay */}
      <CommandPalette />

      {/* Responsive Content Container */}
      <div 
        key={pathname}
        className="flex-1 md:pl-64 min-h-screen pb-16 md:pb-0 flex flex-col bg-warm-bg animate-page-transition"
      >
        {children}
      </div>
    </>
  );
}
