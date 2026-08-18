'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Brain, ArrowRight } from 'lucide-react';
import ThemeToggle from '@/components/layout/ThemeToggle';
import Image from 'next/image';

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-warm-bg text-near-black font-sans flex flex-col animate-fade-in pb-16">
      
      {/* HEADER NAV */}
      <header className="w-full border-b border-border-subtle bg-warm-bg/85 backdrop-blur-md sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 flex-shrink-0 hover:opacity-80 transition-opacity cursor-pointer">
          <div className="w-7 h-7 rounded-none border border-near-black flex items-center justify-center bg-near-black text-warm-bg">
            <Brain className="w-3.5 h-3.5" />
          </div>
          <span className="font-mono text-xs uppercase tracking-widest font-bold text-near-black">Second Brain</span>
        </Link>

        <nav className="flex items-center gap-5 md:gap-7 flex-shrink-0">
          <Link 
            href="/login?mode=login" 
            className="text-xs font-mono uppercase tracking-wider text-near-black font-extrabold hover:text-swiss-red transition-colors"
          >
            Login
          </Link>
          <Link 
            href="/login?mode=register" 
            className="text-xs font-mono uppercase tracking-wider text-near-black font-extrabold hover:text-swiss-red transition-colors"
          >
            Register
          </Link>
          <div className="h-4 w-[1px] bg-border-medium" />
          <ThemeToggle />
        </nav>
      </header>

      {/* HERO & STATIC DIAGRAM SECTION */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-6 pt-12 md:pt-16 space-y-24">
        
        {/* Asymmetric Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center min-h-[500px]">
          
          {/* Hero Left Column */}
          <div className="lg:col-span-5 space-y-6">
            <span className="text-[10px] font-mono text-swiss-red uppercase tracking-widest block font-bold">
              Landing page / 01
            </span>
            <h1 className="text-4xl md:text-5xl font-black tracking-tight leading-[1.1] uppercase font-sans text-near-black">
              Your Knowledge.<br/>Connected.<br/>Understood.
            </h1>
            
            <div className="h-[1.5px] w-12 bg-swiss-red"></div>
            
            <p className="text-sm md:text-base text-charcoal font-normal leading-relaxed">
              Second Brain links your scattered notes, folders, ideas and documents into a personal system you can search, explore and ask questions about in natural language.
            </p>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-2">
              <button
                onClick={() => router.push('/login?mode=register')}
                className="px-6 py-3.5 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center justify-center gap-2 group cursor-pointer font-bold"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
              
              <Link 
                href="/login?mode=login" 
                className="text-xs font-mono uppercase tracking-widest hover:underline text-near-black hover:text-swiss-red text-center py-2 font-black"
              >
                Already have an account? Login
              </Link>
            </div>
          </div>

          {/* Hero Right Column — Static Flow Diagram */}
          <div className="lg:col-span-7 flex items-center justify-center">
            <Image 
              src="/rag-flow.png" 
              alt="Second Brain Knowledge Indexing and Inquiries Flow Diagram" 
              width={850}
              height={550}
              className="w-full h-auto object-contain"
              priority
            />
          </div>

        </section>

        {/* SECTION: PRODUCT STORY */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-8 border-t border-border-subtle pt-16">
          <div className="md:col-span-5 space-y-4">
            <span className="text-[10px] font-mono text-near-black uppercase tracking-widest block font-bold">
              01 / The Problem
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight text-near-black">
              Your knowledge is scattered.
            </h2>
            <p className="text-xs md:text-sm text-charcoal font-normal leading-relaxed">
              Files live across isolated channels. Notes in Notion. Documents on your machine. Transient projects logs. Things you learned six months ago that you forgot you knew. It remains static, disconnected, and hard to leverage.
            </p>
          </div>
          
          <div className="md:col-span-2 hidden md:flex items-center justify-center">
            <div className="h-16 w-[1px] bg-border-medium" />
          </div>

          <div className="md:col-span-5 space-y-4">
            <span className="text-[10px] font-mono text-swiss-red uppercase tracking-widest block font-bold">
              02 / The Solution
            </span>
            <h2 className="text-2xl font-black uppercase tracking-tight text-near-black">
              One connected knowledge system.
            </h2>
            <p className="text-xs md:text-sm text-charcoal font-normal leading-relaxed">
              Second Brain creates a clean digital vault of your knowledge graph. When you query the system, it retrieves exact sources first, synthesizing clear answers built entirely on your own learning data.
            </p>
          </div>
        </section>

        {/* SECTION: SHOW HOW IT WORKS */}
        <section className="space-y-8 border-t border-border-subtle pt-16">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-near-black uppercase tracking-widest block font-bold">
              SYSTEM PIPELINE
            </span>
            <h3 className="text-2xl font-black uppercase tracking-tight text-near-black">
              The Lifecycle of a Note
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 md:gap-4 relative">
            
            <div className="space-y-4">
              <div className="text-4xl font-black text-near-black opacity-30 font-mono">01</div>
              <h4 className="text-sm font-bold uppercase tracking-tight text-near-black">Connect</h4>
              <p className="text-xs text-charcoal font-normal leading-relaxed">
                Connect Notion sync tunnels. Select databases, folders, and personal logs to add to your private index.
              </p>
            </div>

            <div className="space-y-4">
              <div className="text-4xl font-black text-near-black opacity-30 font-mono">02</div>
              <h4 className="text-sm font-bold uppercase tracking-tight text-near-black">Index</h4>
              <p className="text-xs text-charcoal font-normal leading-relaxed">
                Your notes are structured, chunked with overlapping margins, vectorized, and securely indexed.
              </p>
            </div>

            <div className="space-y-4">
              <div className="text-4xl font-black text-near-black opacity-30 font-mono">03</div>
              <h4 className="text-sm font-bold uppercase tracking-tight text-near-black">Retrieve</h4>
              <p className="text-xs text-charcoal font-normal leading-relaxed">
                Ask questions using natural language. The system retrieves exact matching sources before formulating replies.
              </p>
            </div>

            <div className="space-y-4">
              <div className="text-4xl font-black text-near-black opacity-30 font-mono">04</div>
              <h4 className="text-sm font-bold uppercase tracking-tight text-near-black">Remember</h4>
              <p className="text-xs text-charcoal font-normal leading-relaxed">
                Get grounded summaries referenced back to source notebooks. Build a system that grows alongside you.
              </p>
            </div>

          </div>
        </section>

        {/* SECTION: PRODUCT PREVIEW */}
        <section className="space-y-6 border-t border-border-subtle pt-16">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-near-black uppercase tracking-widest block font-bold">
              PRODUCT VIEWPORT
            </span>
            <h3 className="text-2xl font-black uppercase tracking-tight text-near-black">
              Workspace Preview
            </h3>
          </div>

          <div className="border border-border-subtle bg-warm-card shadow-sm flex flex-col md:grid md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-border-subtle">
            
            {/* Viewport Left */}
            <div className="md:col-span-8 p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                <span className="text-[10px] font-mono text-near-black uppercase tracking-wider block font-bold">Inquiry Panel</span>
                <span className="text-[9px] font-mono border border-emerald-600 text-emerald-600 px-1">COMPLETED</span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-near-black uppercase font-bold">Question</span>
                  <p className="text-sm font-semibold text-near-black">&quot;Where did I save the Kyoto travel itinerary?&quot;</p>
                </div>

                <div className="space-y-1.5 pt-2">
                  <span className="text-[9px] font-mono text-near-black uppercase font-bold">Synthesized Grounded Answer</span>
                  <div className="text-xs text-charcoal space-y-2 leading-relaxed font-normal">
                    <p>According to your travel notes, your Japan itinerary details check-in instructions and transit routes:</p>
                    <ul className="list-disc pl-4 space-y-1">
                      <li>Hotel check-in is scheduled for 3 PM (Kyoto Grand Hotel).</li>
                      <li>Your JR Pass voucher needs to be physical and should be collected at Tokyo Station.</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Viewport Right */}
            <div className="md:col-span-4 p-6 bg-warm-bg space-y-4">
              <span className="text-[10px] font-mono text-near-black uppercase tracking-wider block font-bold">Grounded Sources</span>
              
              <div className="space-y-3">
                <div className="border border-border-subtle p-3 bg-warm-card space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-near-black">01 / Kyoto Itinerary</span>
                    <span className="text-[8px] font-mono px-1 bg-warm-bg text-swiss-red font-bold">94% relevance</span>
                  </div>
                  <p className="text-[9px] text-charcoal font-normal line-clamp-2 leading-relaxed">
                    Hotel check-in at 3 PM. Train passes can be collected at Tokyo Station. Sightseeing in Kyoto begins tomorrow...
                  </p>
                </div>

                <div className="border border-border-subtle p-3 bg-warm-card space-y-1">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-bold text-near-black">02 / Travel Notes</span>
                    <span className="text-[8px] font-mono px-1 bg-warm-bg text-near-black font-bold">76% relevance</span>
                  </div>
                  <p className="text-[9px] text-charcoal font-normal line-clamp-2 leading-relaxed">
                    Bring comfortable walking shoes for temples. Suica/Pasmo transit cards work seamlessly on Kyoto city buses...
                  </p>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION: FINAL CTA */}
        <section className="bg-near-black text-warm-bg p-8 md:p-16 text-center space-y-6">
          <div className="w-10 h-10 rounded-none border border-warm-bg flex items-center justify-center bg-transparent text-warm-bg mx-auto">
            <Brain className="w-5 h-5 text-warm-bg" />
          </div>

          <div className="space-y-2">
            <h1 className="text-xl md:text-2xl font-black uppercase tracking-tight text-warm-bg">
              Build your Second Brain.
            </h1>
            <p className="text-xs text-stone-300 max-w-sm mx-auto font-light leading-relaxed">
              Your knowledge is already yours. Link your accounts and make it useful.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => router.push('/login?mode=register')}
              className="px-8 py-3 bg-warm-bg text-near-black hover:bg-stone-200 text-xs font-mono uppercase tracking-widest transition-colors inline-flex items-center gap-2 cursor-pointer font-bold"
            >
              <span>Get Started</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="w-full max-w-5xl mx-auto px-6 pt-12 border-t border-border-subtle/50 flex flex-col md:flex-row items-center justify-between text-[10px] font-mono text-near-black uppercase tracking-widest gap-4 font-bold">
        <span>Second Brain Platform</span>
        <span>© 2026. All rights reserved.</span>
      </footer>

    </div>
  );
}
