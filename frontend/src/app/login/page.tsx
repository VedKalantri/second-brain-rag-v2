'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Brain, ArrowRight } from 'lucide-react';
import ThemeToggle from '@/components/layout/ThemeToggle';
import Link from 'next/link';
import { login, register, saveSession } from '@/lib/api/auth';


function LoginForm() {
  const searchParams = useSearchParams();
  const mode = searchParams.get('mode');
  
  const [isRegistering, setIsRegistering] = useState(() => {
    return mode === 'register';
  });
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (mode === 'register') {
        setIsRegistering(true);
      } else if (mode === 'login') {
        setIsRegistering(false);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [mode]);

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!email || !password || (isRegistering && !name)) return;

  setLoading(true);

  try {
    const authResponse = isRegistering
      ? await register(name, email, password)
      : await login(email, password);

    saveSession(authResponse);

    localStorage.setItem(
      'sb_onboarding_completed',
      String(authResponse.user.onboarding_completed)
    );

    window.dispatchEvent(new Event('sb-auth-change'));

    // Let AppWrapper handle the correct destination.
    window.location.href = authResponse.user.onboarding_completed
      ? '/dashboard'
      : '/onboarding';

  } catch (error) {
    console.error('Authentication failed:', error);

    alert(
      error instanceof Error
        ? error.message
        : 'Authentication failed. Please try again.'
    );
  } finally {
    setLoading(false);
  }
};

  return (
    <div className="min-h-screen flex flex-col bg-warm-bg text-near-black">
      
      {/* Top Navigation */}
      <header className="w-full border-b border-border-subtle bg-warm-bg/85 backdrop-blur-md px-6 py-4 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2.5 hover:opacity-80 transition-opacity cursor-pointer">
          <div className="w-7 h-7 rounded-none border border-near-black flex items-center justify-center bg-near-black text-warm-bg">
            <Brain className="w-3.5 h-3.5" />
          </div>
          <span className="font-mono text-xs uppercase tracking-widest font-bold">Second Brain</span>
        </Link>
        <ThemeToggle />
      </header>

      {/* Main Form Scaffolding */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 max-w-7xl mx-auto w-full">
        
        {/* LEFT COLUMN: Brand Experience */}
        <section className="hidden md:flex md:col-span-7 border-b md:border-b-0 md:border-r border-border-subtle p-8 md:p-16 flex-col justify-between min-h-[300px] md:min-h-[calc(100vh-69px)]">
          <div className="space-y-6 my-auto max-w-lg pt-8 pb-8">
            <span className="text-[10px] font-mono text-swiss-red uppercase tracking-widest block font-bold">
              PLATFORM PORTAL / 02
            </span>
            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight uppercase font-sans">
              YOUR KNOWLEDGE.<br/>CONNECTED.
            </h2>
            <div className="h-[1.5px] w-12 bg-swiss-red"></div>
            <p className="text-sm md:text-base text-charcoal font-normal leading-relaxed">
              A private digital workspace to archive notes, map document chunks, and ground assistant queries in your personal knowledge base.
            </p>
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono text-near-black uppercase tracking-widest border-t border-border-subtle/50 pt-4 font-bold">
            <span>Authentication Gateway</span>
            <span>Handshake</span>
          </div>
        </section>

        {/* RIGHT COLUMN: Auth Forms */}
        <section className="md:col-span-5 p-8 md:p-16 flex flex-col justify-center min-h-[400px] md:min-h-[calc(100vh-69px)] bg-warm-bg">
          <div className="w-full max-w-sm mx-auto space-y-8">
            
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase tracking-widest text-swiss-red font-bold">
                {isRegistering ? 'Compose Identity' : 'Portal Handshake'}
              </h3>
              <h1 className="text-2xl font-bold uppercase tracking-tight text-near-black">
                {isRegistering ? 'Create Your Second Brain' : 'Welcome Back'}
              </h1>
              <p className="text-xs text-charcoal font-normal leading-relaxed">
                {isRegistering 
                  ? 'Start connecting the knowledge you want to remember.' 
                  : 'Continue building your Second Brain.'}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              
              {isRegistering && (
                <div className="space-y-1">
                  <label htmlFor="name-input" className="text-[10px] font-mono text-near-black uppercase tracking-wider block font-bold">
                    Full Name
                  </label>
                  <input
                    id="name-input"
                    type="text"
                    placeholder="Ved"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-transparent border-b border-border-medium py-2 text-sm text-near-black font-sans focus:border-near-black placeholder:text-warm-gray"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="email-input" className="text-[10px] font-mono text-near-black uppercase tracking-wider block font-bold">
                  Email Address
                </label>
                <input
                  id="email-input"
                  type="email"
                  placeholder="ved@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full bg-transparent border-b border-border-medium py-2 text-sm text-near-black font-sans focus:border-near-black placeholder:text-warm-gray"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="password-input" className="text-[10px] font-mono text-near-black uppercase tracking-wider block font-bold">
                  Secret Password
                </label>
                <input
                  id="password-input"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-transparent border-b border-border-medium py-2 text-sm text-near-black font-sans focus:border-near-black placeholder:text-warm-gray"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 bg-near-black hover:bg-near-black/90 disabled:opacity-50 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer font-bold"
              >
                <span>{loading ? 'Verifying Credentials...' : isRegistering ? 'Create Account' : 'Continue'}</span>
                {!loading && <ArrowRight className="w-3.5 h-3.5" />}
              </button>
            </form>

            {/* Toggle Switch */}
            <div className="pt-6 border-t border-border-subtle/50 text-center">
              <button
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setEmail('');
                  setPassword('');
                  setName('');
                }}
                className="text-xs text-near-black hover:text-swiss-red hover:underline font-mono cursor-pointer font-extrabold"
              >
                {isRegistering 
                  ? 'Already have an account? Sign in' 
                  : "Don't have an account? Create account"}
              </button>
            </div>

          </div>
        </section>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center min-h-screen bg-warm-bg text-near-black font-mono text-xs">
        LOADING AUTHENTICATION MODULE...
      </div>
    }>
      <LoginForm />
    </Suspense>
  );
}
