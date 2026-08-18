'use client';

import { useState, useEffect, ComponentType } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getNotes } from '@/lib/api/notes';
import { mockQuestions } from '@/lib/api/mockData';
import { Note } from '@/types';
import { ArrowRight, Terminal, Brain, RefreshCw, Database, Clock } from 'lucide-react';

export default function Dashboard() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [greeting, setGreeting] = useState('Good morning');
  
  const [dashboardActivity, setDashboardActivity] = useState<Array<{
    title: string;
    detail: string;
    time: string;
    icon: ComponentType<{ className?: string }>;
  }>>([]);

  useEffect(() => {
    // Dynamic hour-aware greeting
    setTimeout(() => {
      const hour = new Date().getHours();
      if (hour < 12) setGreeting('Good morning');
      else if (hour < 17) setGreeting('Good afternoon');
      else setGreeting('Good evening');
    }, 0);

    // Fetch notes and mock dynamic activity
    getNotes().then(notes => {
      setRecentNotes(notes.slice(0, 3));
      setLoading(false);

      if (notes.length > 0) {
        setDashboardActivity([
          { title: 'Asked about Kyoto travel', detail: 'Retrieved 2 context chunks', time: '11:42', icon: Clock },
          { title: 'Added Weekly Meal Prep notes', detail: 'Indexed 6 chunks', time: '10:21', icon: Database },
          { title: 'Notion synchronized', detail: 'Synced 4 primary nodes', time: '09:14', icon: RefreshCw }
        ]);
      }
    });
  }, []);

  const handleAskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    router.push(`/ask?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full space-y-12 animate-fade-in pb-20">
      
      {/* 1. CENTRAL ASK WORKSPACE PANEL (Primary Priority) */}
      <section className="text-center py-6 md:py-10 space-y-6">
        <div className="space-y-2">
          <span className="text-[10px] font-mono text-swiss-red uppercase tracking-widest block font-bold">
            Platform Gateway / Ingest
          </span>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-near-black font-sans">
            {greeting}, Ved.
          </h1>
          <p className="text-xs md:text-sm text-stone-600 dark:text-stone-300 font-light max-w-md mx-auto leading-relaxed">
            What would you like to remember today?
          </p>
        </div>

        <div className="max-w-2xl mx-auto">
          <form onSubmit={handleAskSubmit} className="relative">
            <input
              id="ask-input"
              type="text"
              placeholder="Ask your Second Brain..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-warm-bg border-2 border-near-black px-5 py-4 pr-12 text-sm text-near-black font-sans focus:border-swiss-red transition-colors placeholder:text-warm-gray font-light"
            />
            <button
              type="submit"
              className="absolute right-3 top-3 p-2 bg-near-black text-warm-bg hover:bg-near-black/90 transition-colors cursor-pointer"
              aria-label="Search Second Brain"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="flex items-center justify-between text-[10px] text-warm-gray font-mono pt-2 px-1">
            <div className="flex items-center gap-1.5">
              <Terminal className="w-3.5 h-3.5 text-swiss-red" />
              <span>Vector lookup grounded in your files</span>
            </div>
            <span className="hidden sm:inline">Press Enter ↵ to retrieve</span>
          </div>
        </div>
      </section>

      {loading ? (
        <div className="py-24 text-center text-xs text-warm-gray font-mono uppercase tracking-widest animate-pulse">
          Loading Personal Workspace...
        </div>
      ) : recentNotes.length === 0 ? (
        /* Empty Dashboard State — with reference skeleton diagram */
        <section className="border border-border-subtle p-8 md:p-16 flex flex-col items-center justify-center bg-warm-card text-center space-y-8">
          
          {/* Subtle Visual representation of knowledge system skeleton */}
          <div className="w-64 h-32 relative opacity-40 dark:opacity-20 pointer-events-none">
            <svg className="w-full h-full" viewBox="0 0 200 100" fill="none">
              {/* Dashed lines converging to brain */}
              <path d="M 20,20 Q 60,20 100,50" stroke="#1C1A17" strokeWidth="1" strokeDasharray="3,3" />
              <path d="M 20,50 Q 60,50 100,50" stroke="#1C1A17" strokeWidth="1" strokeDasharray="3,3" />
              <path d="M 20,80 Q 60,80 100,50" stroke="#1C1A17" strokeWidth="1" strokeDasharray="3,3" />
              <path d="M 100,50 H 180" stroke="#1C1A17" strokeWidth="1" strokeDasharray="3,3" />
              
              {/* Outer nodes */}
              <circle cx="20" cy="20" r="4" fill="none" stroke="#1C1A17" strokeWidth="1" />
              <circle cx="20" cy="50" r="4" fill="none" stroke="#1C1A17" strokeWidth="1" />
              <circle cx="20" cy="80" r="4" fill="none" stroke="#1C1A17" strokeWidth="1" />
              
              {/* Brain Center node */}
              <circle cx="100" cy="50" r="10" fill="none" stroke="#1C1A17" strokeWidth="1" />
              <circle cx="180" cy="50" r="4" fill="none" stroke="#1C1A17" strokeWidth="1" />
            </svg>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-warm-card p-1">
              <Brain className="w-4 h-4 text-near-black" />
            </div>
          </div>

          <div className="space-y-2">
            <h2 className="text-[10px] font-mono uppercase tracking-widest text-swiss-red font-bold">Workspace Inactive</h2>
            <h1 className="text-xl font-bold uppercase tracking-tight text-near-black">
              Your Second Brain is Empty
            </h1>
            <p className="text-xs text-stone-600 dark:text-stone-400 max-w-sm mx-auto font-light leading-relaxed">
              Connect your knowledge base to begin structuring notes, extracting chunks, and generating semantic vector indexes.
            </p>
          </div>

          <div className="pt-2">
            <button
              onClick={() => router.push('/onboarding')}
              className="px-6 py-2.5 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <span>Connect Notion</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </section>
      ) : (
        /* Populated Dashboard State */
        <>
          {/* ASYMMETRIC GRID OF CONTENT */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 pt-4">
            
            {/* Left Column: Recently Added Notes (Left Column - 7 Columns Wide) */}
            <section className="md:col-span-7 space-y-6">
              <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                <h4 className="text-[10px] uppercase font-mono tracking-widest text-warm-gray font-bold">
                  Recently Added
                </h4>
                <Link href="/knowledge" className="text-xs text-swiss-red hover:underline font-mono">
                  View library
                </Link>
              </div>

              <div className="divide-y divide-border-subtle/40">
                {recentNotes.map((note) => (
                  <div key={note.id} className="py-4 first:pt-0 group">
                    <Link href={`/knowledge/${note.id}`} className="space-y-2 block">
                      <div className="flex items-start justify-between gap-4">
                        <h5 className="text-sm font-semibold text-near-black group-hover:text-swiss-red transition-colors duration-150 leading-tight">
                          {note.title}
                        </h5>
                        <span className="text-[9px] font-mono px-2 py-0.5 border border-border-subtle bg-warm-card text-warm-gray flex-shrink-0 uppercase font-semibold">
                          {note.category}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] text-warm-gray font-mono">
                        <span className="uppercase">{note.type}</span>
                        <span>•</span>
                        <span>Updated {note.updatedAt}</span>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>
            </section>

            {/* Right Column: Secondary Explorer Feed (Right Column - 5 Columns Wide) */}
            <section className="md:col-span-5 space-y-10">
              
              {/* Continue Exploring */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <h4 className="text-[10px] uppercase font-mono tracking-widest text-warm-gray font-bold">
                    Continue Exploring
                  </h4>
                </div>

                <ul className="space-y-1">
                  {mockQuestions.map((q, idx) => (
                    <li key={idx} className="group border-b border-border-subtle/30 last:border-0">
                      <button
                        onClick={() => router.push(`/ask?q=${encodeURIComponent(q)}`)}
                        className="w-full text-left py-3 text-xs text-stone-700 hover:text-near-black group-hover:pl-1 transition-all duration-150 flex items-center justify-between cursor-pointer"
                      >
                        <span className="truncate pr-4 font-light">&quot;{q}&quot;</span>
                        <ArrowRight className="w-3.5 h-3.5 text-warm-gray group-hover:text-swiss-red opacity-0 group-hover:opacity-100 transition-all" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Knowledge Activity */}
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-border-subtle pb-2">
                  <h4 className="text-[10px] uppercase font-mono tracking-widest text-warm-gray font-bold">
                    Knowledge Activity
                  </h4>
                  <Link href="/activity" className="text-xs text-stone-600 hover:underline font-mono">
                    View timeline
                  </Link>
                </div>

                <div className="space-y-4 font-mono text-[10px] text-stone-700 dark:text-stone-300">
                  {dashboardActivity.map((activity, index) => {
                    const Icon = activity.icon;
                    return (
                      <div key={index} className="flex gap-3 items-start">
                        <Icon className="w-3.5 h-3.5 text-swiss-red flex-shrink-0 mt-0.5" />
                        <div className="space-y-0.5">
                          <div className="font-semibold text-near-black">{activity.title}</div>
                          <div className="text-warm-gray leading-normal">{activity.detail}</div>
                          <div className="text-[8px] text-warm-gray/60">{activity.time}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </section>

          </div>

          {/* 3. DISCREET METRICS (Secondary / Editorial Text Row at the bottom) */}
          <section className="border-t border-border-subtle pt-6">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 font-mono text-[10px] uppercase text-warm-gray tracking-wider">
              <div>
                <span className="text-near-black font-semibold">142</span> Notes
              </div>
              <div className="text-stone-300">│</div>
              <div>
                <span className="text-near-black font-semibold">48</span> Documents
              </div>
              <div className="text-stone-300">│</div>
              <div>
                <span className="text-near-black font-semibold">4</span> Sources
              </div>
              <div className="text-stone-300">│</div>
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full inline-block animate-pulse" />
                <div>
                  <span className="text-near-black font-semibold">Synced</span>
                </div>
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
