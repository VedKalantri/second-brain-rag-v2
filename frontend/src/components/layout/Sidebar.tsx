'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { 
  Grid3X3, 
  Search, 
  Archive, 
  Clock, 
  SlidersHorizontal,
  Brain,
  LogOut
} from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: Grid3X3 },
  { href: '/ask', label: 'Ask Brain', icon: Search },
  { href: '/knowledge', label: 'Knowledge', icon: Archive },
  { href: '/activity', label: 'Activity', icon: Clock },
  { href: '/settings', label: 'Settings', icon: SlidersHorizontal },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem('sb_session');
    localStorage.removeItem('sb_onboarding_completed');
    window.dispatchEvent(new Event('sb-auth-change'));
    router.push('/');
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 bg-warm-bg border-r border-border-subtle p-6 select-none z-20">
        
        {/* Clickable Branding header */}
        <Link 
          href="/dashboard" 
          className="flex items-center gap-3 pb-8 border-b border-border-subtle mb-8 hover:opacity-80 transition-opacity cursor-pointer"
        >
          <div className="w-7 h-7 rounded-none border border-near-black flex items-center justify-center bg-near-black text-warm-bg">
            <Brain className="w-3.5 h-3.5" />
          </div>
          <div>
            <h1 className="font-sans font-bold text-near-black text-sm tracking-tight leading-none uppercase">Second Brain</h1>
            <span className="text-[9px] text-warm-gray uppercase tracking-widest font-mono">Workspace</span>
          </div>
        </Link>

        {/* Navigation Items */}
        <nav className="flex-1 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 py-2 text-sm transition-all duration-150 border-l-2 border-transparent rounded-none",
                  isActive 
                    ? "text-near-black border-swiss-red font-medium pl-3" 
                    : "text-warm-gray hover:text-near-black pl-3"
                )}
              >
                <Icon className={cn("w-4.5 h-4.5", isActive ? "text-swiss-red" : "text-warm-gray")} />
                <span>{item.label}</span>
              </Link>
            );
          })}

          <button
            onClick={handleLogout}
            className="flex items-center gap-3 py-2 text-sm transition-all duration-150 border-l-2 border-transparent text-warm-gray hover:text-swiss-red pl-3 w-full text-left cursor-pointer"
          >
            <LogOut className="w-4.5 h-4.5 text-warm-gray" />
            <span>Logout</span>
          </button>
        </nav>

        {/* Footer with Dark Mode Toggle */}
        <div className="pt-6 border-t border-border-subtle space-y-4">
          
          <div className="flex items-center justify-between border-b border-border-subtle/40 pb-2">
            <span className="text-[9px] text-warm-gray font-mono uppercase tracking-wider">Appearance</span>
            <ThemeToggle />
          </div>

          <div className="p-3 bg-warm-card/60 thin-border text-[11px] text-warm-gray font-mono space-y-1 leading-relaxed">
            <div>SYSTEM READY</div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full animate-pulse" />
              <span>Connected (Mock API)</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Bottom Bar Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-warm-bg/95 backdrop-blur-md border-t border-border-subtle flex items-center justify-around py-2 px-2 z-20">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-1 py-1 px-2 text-[10px] tracking-wide font-mono transition-all duration-150",
                isActive ? "text-swiss-red font-bold" : "text-warm-gray"
              )}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label.split(' ')[0]}</span>
            </Link>
          );
        })}

        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-1 py-1 px-2 text-[10px] tracking-wide font-mono text-warm-gray hover:text-swiss-red transition-all cursor-pointer"
        >
          <LogOut className="w-5 h-5" />
          <span>Logout</span>
        </button>
      </nav>
    </>
  );
}
