'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Brain,
  ArrowRight,
  Check,
  Database,
  RefreshCw,
  Layers,
  CheckCircle2,
} from 'lucide-react';

import {
  connectNotion,
  getNotionPages,
  getNotionStatus,
  syncNotionPages,
  type NotionPage,
  type NotionSyncResult,
} from '@/lib/api/notion';

export default function OnboardingPage() {
  const router = useRouter();

  const [step, setStep] = useState(1);

  const [notionPages, setNotionPages] = useState<NotionPage[]>([]);
  const [selectedPageIds, setSelectedPageIds] = useState<string[]>([]);

  const [loadingPages, setLoadingPages] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [syncResult, setSyncResult] =
    useState<NotionSyncResult | null>(null);

  const [error, setError] = useState('');

  /*
   * ---------------------------------------------------------
   * HANDLE NOTION OAUTH CALLBACK
   * ---------------------------------------------------------
   *
   * Backend redirects here after successful Notion authorization:
   *
   * /onboarding?notion=connected
   *
   * or
   *
   * /onboarding?notion=error
   */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const notionStatus = params.get('notion');

    if (notionStatus === 'connected') {
      setError('');

      // Remove query parameter from browser URL.
      window.history.replaceState({}, '', '/onboarding');

      // Move directly to real Notion page selection.
      setStep(5);

      void loadNotionPages();
    }

    if (notionStatus === 'error') {
      setError(
        'Notion authorization failed. Please try connecting again.'
      );

      window.history.replaceState({}, '', '/onboarding');

      setStep(3);
    }
  }, []);

  /*
   * ---------------------------------------------------------
   * LOAD REAL NOTION PAGES
   * ---------------------------------------------------------
   */
  const loadNotionPages = async () => {
    setLoadingPages(true);
    setError('');

    try {
      const status = await getNotionStatus();

      if (!status.connected) {
        setError(
          'Notion is not connected. Please authorize Notion first.'
        );

        setStep(3);
        return;
      }

      const pages = await getNotionPages();

      setNotionPages(pages);

      if (pages.length === 0) {
        setError(
          'No accessible Notion pages were found. Make sure your integration has access to the pages you want to import.'
        );
      }
    } catch (err) {
      console.error('Failed to load Notion pages:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to load your Notion pages.'
      );
    } finally {
      setLoadingPages(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * SELECT / DESELECT NOTION PAGE
   * ---------------------------------------------------------
   */
  const togglePage = (pageId: string) => {
    setSelectedPageIds((current) => {
      if (current.includes(pageId)) {
        return current.filter((id) => id !== pageId);
      }

      return [...current, pageId];
    });
  };

  const getSelectedCount = () => {
    return selectedPageIds.length;
  };

  /*
   * ---------------------------------------------------------
   * REAL NOTION OAUTH
   * ---------------------------------------------------------
   */
  const handleConnectNotion = async () => {
    setError('');

    try {
      await connectNotion();
    } catch (err) {
      console.error('Notion connection failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Unable to connect to Notion.'
      );
    }
  };

  /*
   * ---------------------------------------------------------
   * REAL NOTION SYNC
   * ---------------------------------------------------------
   */
  const handleImportKnowledge = async () => {
    if (selectedPageIds.length === 0) {
      return;
    }

    setError('');
    setSyncResult(null);
    setSyncing(true);

    // Move to the real backend processing screen.
    setStep(6);

    try {
      const result = await syncNotionPages(selectedPageIds);

      setSyncResult(result);

      // Backend has actually completed the sync.
      setTimeout(() => {
        setStep(7);
      }, 500);
    } catch (err) {
      console.error('Notion sync failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'Notion synchronization failed.'
      );

      setSyncing(false);

      // Return to page selection so user can retry.
      setStep(5);
    } finally {
      setSyncing(false);
    }
  };

  /*
   * ---------------------------------------------------------
   * FINISH ONBOARDING
   * ---------------------------------------------------------
   */
  const handleFinishOnboarding = () => {
    localStorage.setItem('sb_onboarding_completed', 'true');
    localStorage.setItem('sb_notion_synced', 'true');

    window.dispatchEvent(new Event('sb-auth-change'));

    router.replace('/dashboard');
  };

  /*
   * ---------------------------------------------------------
   * CALCULATE ACTUAL SYNC STATS
   * ---------------------------------------------------------
   */
  const totalDocuments = syncResult?.documents.length ?? 0;

  const totalChunks =
    syncResult?.documents.reduce(
      (total, document) => total + document.chunks,
      0
    ) ?? 0;

  return (
    <div className="min-h-screen flex items-center justify-center bg-warm-bg text-near-black font-sans p-6">
      <div className="w-full max-w-xl border border-border-subtle p-6 md:p-12 bg-warm-bg space-y-8 animate-fade-in">

        {/* =====================================================
            PROGRESS DOTS
        ===================================================== */}

        <div className="flex items-center gap-1.5 justify-center pb-4 border-b border-border-subtle/50">
          {[1, 2, 3, 5, 6, 7].map((num) => (
            <div
              key={num}
              className={`h-1.5 transition-all duration-300 ${
                num === step
                  ? 'w-6 bg-near-black'
                  : num < step
                  ? 'w-1.5 bg-swiss-red'
                  : 'w-1.5 bg-border-medium'
              }`}
            />
          ))}
        </div>

        {/* =====================================================
            ERROR MESSAGE
        ===================================================== */}

        {error && (
          <div className="border border-swiss-red bg-red-50 dark:bg-red-950/20 p-3 text-xs text-swiss-red font-mono leading-relaxed">
            {error}
          </div>
        )}

        {/* =====================================================
            STEP 1 — WELCOME
        ===================================================== */}

        {step === 1 && (
          <div className="space-y-6 text-center py-6 animate-slide-down">

            <div className="w-12 h-12 rounded-none border border-near-black flex items-center justify-center bg-near-black text-warm-bg mx-auto">
              <Brain className="w-6 h-6 animate-pulse" />
            </div>

            <div className="space-y-2">

              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Ingestion Stage 01
              </h3>

              <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-near-black">
                Welcome to Second Brain
              </h1>

              <p className="text-sm text-stone-700 dark:text-stone-300 max-w-sm mx-auto font-light leading-relaxed">
                Your knowledge shouldn&apos;t be scattered across disconnected
                channels. Connect the things you already know, and make them
                instantly searchable.
              </p>

            </div>

            <div className="pt-4">

              <button
                onClick={() => setStep(2)}
                className="px-6 py-2.5 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </div>
          </div>
        )}

        {/* =====================================================
            STEP 2 — CONNECT KNOWLEDGE
        ===================================================== */}

        {step === 2 && (
          <div className="space-y-6 animate-slide-down">

            <div className="space-y-1">

              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Ingestion Stage 02
              </h3>

              <h1 className="text-xl font-bold uppercase tracking-tight text-near-black">
                Connect Your Knowledge
              </h1>

              <p className="text-xs text-warm-gray font-light">
                Select your primary notes provider. Notion acts as the core
                knowledge library interface.
              </p>

            </div>

            <div className="border border-near-black p-5 bg-warm-card hover:bg-warm-card-hover transition-colors space-y-4">

              <div className="flex justify-between items-start">

                <div>
                  <h4 className="text-sm font-bold text-near-black tracking-tight">
                    NOTION
                  </h4>

                  <span className="text-[10px] text-warm-gray font-mono block mt-0.5">
                    NOTES, WIKIS & DATABASES
                  </span>
                </div>

                <span className="text-[9px] font-mono border border-near-black bg-warm-bg px-1.5 py-0.5 text-near-black uppercase font-bold tracking-wider">
                  PRIMARY SOURCE
                </span>

              </div>

              <p className="text-xs text-stone-600 dark:text-stone-400 font-light">
                Connect your own Notion workspace and choose the pages you
                want Second Brain to index.
              </p>

              <button
                onClick={() => {
                  setError('');
                  setStep(3);
                }}
                className="flex items-center gap-1.5 text-xs font-mono font-bold text-swiss-red hover:underline"
              >
                <span>Connect →</span>
              </button>

            </div>
          </div>
        )}

        {/* =====================================================
            STEP 3 — REAL NOTION AUTHORIZATION
        ===================================================== */}

        {step === 3 && (
          <div className="space-y-6 animate-slide-down text-center py-4">

            <div className="space-y-1">

              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Notion Handshake
              </h3>

              <h1 className="text-xl font-bold uppercase tracking-tight text-near-black">
                Authorize Integration
              </h1>

              <p className="text-xs text-warm-gray max-w-sm mx-auto font-light leading-relaxed">
                Connect your own Notion account to sync selected knowledge
                into your private vector index.
              </p>

            </div>

            <div className="border border-border-subtle p-6 bg-warm-card/40 flex flex-col items-center gap-4 max-w-sm mx-auto">

              <div className="flex items-center gap-3">

                <Brain className="w-6 h-6 text-near-black" />

                <span className="text-stone-300 text-lg">
                  ➔
                </span>

                <span className="w-6 h-6 rounded-sm bg-near-black text-warm-bg flex items-center justify-center font-bold text-sm">
                  N
                </span>

              </div>

              <p className="text-[10px] text-warm-gray max-w-[220px] leading-relaxed">
                Second Brain will request access through Notion&apos;s official
                authorization flow. Your workspace remains under your control.
              </p>

            </div>

            <div className="pt-2 flex justify-center gap-4">

              <button
                onClick={() => setStep(2)}
                className="px-4 py-2 border border-border-medium hover:border-near-black text-xs font-mono uppercase text-stone-700 hover:text-near-black transition-colors"
              >
                Back
              </button>

              <button
                onClick={handleConnectNotion}
                className="px-6 py-2 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center gap-1.5"
              >
                <span>Continue with Notion</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

            </div>
          </div>
        )}

        {/* =====================================================
            STEP 5 — REAL NOTION PAGES
        ===================================================== */}

        {step === 5 && (
          <div className="space-y-6 animate-slide-down">

            <div className="space-y-1">

              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Ingestion Stage 03
              </h3>

              <h1 className="text-xl font-bold uppercase tracking-tight text-near-black">
                Select What to Import
              </h1>

              <p className="text-xs text-warm-gray font-light">
                Select the Notion pages you want to index in your Second Brain.
              </p>

            </div>

            {/* =================================================
                REAL NOTION PAGE LIST
            ================================================= */}

            <div className="border border-border-subtle bg-warm-card divide-y divide-border-subtle/50 font-mono text-xs">

              {loadingPages ? (

                <div className="p-8 text-center text-warm-gray">
                  <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-3" />
                  LOADING NOTION PAGES...
                </div>

              ) : notionPages.length === 0 ? (

                <div className="p-8 text-center text-warm-gray leading-relaxed">
                  No accessible Notion pages were found.
                </div>

              ) : (

                notionPages.map((page) => {

                  const selected =
                    selectedPageIds.includes(page.id);

                  return (
                    <div
                      key={page.id}
                      className="flex items-center justify-between p-3.5 hover:bg-warm-card-hover cursor-pointer"
                      onClick={() => togglePage(page.id)}
                    >

                      <div className="flex flex-col min-w-0 pr-4">

                        <span className="font-semibold text-near-black truncate">
                          {page.title || 'Untitled'}
                        </span>

                        <span className="text-[9px] text-warm-gray uppercase mt-0.5">
                          Notion Page
                        </span>

                      </div>

                      <input
                        type="checkbox"
                        checked={selected}
                        readOnly
                        className="accent-near-black w-4 h-4 cursor-pointer flex-shrink-0"
                      />

                    </div>
                  );
                })

              )}

            </div>

            {/* =================================================
                SELECTION SUMMARY
            ================================================= */}

            <div className="flex items-center justify-between text-[10px] font-mono text-warm-gray pt-1">

              <span>
                Selected {getSelectedCount()} of {notionPages.length} pages
              </span>

              <span>
                {selectedPageIds.length === 0
                  ? 'No pages selected'
                  : `${selectedPageIds.length} pages ready`}
              </span>

            </div>

            {/* =================================================
                BUTTONS
            ================================================= */}

            <div className="pt-2 flex justify-end gap-3">

              <button
                onClick={() => setStep(3)}
                className="px-4 py-2 border border-border-medium hover:border-near-black text-xs font-mono uppercase text-stone-700 hover:text-near-black transition-colors"
              >
                Back
              </button>

              <button
                onClick={handleImportKnowledge}
                disabled={
                  selectedPageIds.length === 0 ||
                  loadingPages ||
                  syncing
                }
                className="px-6 py-2 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center gap-1.5 disabled:opacity-30 disabled:hover:bg-near-black"
              >

                {syncing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Syncing...</span>
                  </>
                ) : (
                  <>
                    <span>Import Knowledge</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </>
                )}

              </button>

            </div>

          </div>
        )}

        {/* =====================================================
            STEP 6 — REAL BACKEND SYNC
        ===================================================== */}

        {step === 6 && (
          <div className="space-y-6 animate-slide-down">

            <div className="space-y-1">

              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Ingestion Stage 04
              </h3>

              <h1 className="text-xl font-bold uppercase tracking-tight text-near-black">
                Importing Your Knowledge
              </h1>

              <p className="text-xs text-warm-gray font-light">
                Fetching your selected Notion pages, splitting content,
                generating BGE embeddings, and indexing them in ChromaDB.
              </p>

            </div>

            {/* =================================================
                REAL PROCESS INDICATORS
            ================================================= */}

            <div className="space-y-3 font-mono text-xs text-stone-700 dark:text-stone-300">

              <div className="flex items-center justify-between border-b border-border-subtle pb-2">

                <span className="flex items-center gap-2">

                  <Database className="w-4 h-4 text-warm-gray" />

                  <span>
                    Fetching selected Notion pages
                  </span>

                </span>

                <span className="text-swiss-red font-semibold flex items-center gap-1">

                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />

                  <span>
                    {syncing ? 'ACTIVE' : 'COMPLETE'}
                  </span>

                </span>

              </div>

              <div className="flex items-center justify-between border-b border-border-subtle pb-2">

                <span className="flex items-center gap-2">

                  <Layers className="w-4 h-4 text-warm-gray" />

                  <span>
                    Extracting page content
                  </span>

                </span>

                <span className="text-swiss-red animate-pulse">
                  PROCESSING
                </span>

              </div>

              <div className="flex items-center justify-between border-b border-border-subtle pb-2">

                <span className="flex items-center gap-2">

                  <RefreshCw className="w-4 h-4 text-warm-gray" />

                  <span>
                    Generating semantic chunks
                  </span>

                </span>

                <span className="text-swiss-red animate-pulse">
                  PROCESSING
                </span>

              </div>

              <div className="flex items-center justify-between pb-2">

                <span className="flex items-center gap-2">

                  <Brain className="w-4 h-4 text-warm-gray" />

                  <span>
                    Generating BGE embeddings & indexing ChromaDB
                  </span>

                </span>

                <span className="text-swiss-red animate-pulse">
                  PROCESSING
                </span>

              </div>

            </div>

            {/* =================================================
                SYNC STATUS
            ================================================= */}

            <div className="space-y-1.5 pt-2">

              <div className="w-full bg-border-subtle h-2 overflow-hidden">

                <div
                  className="bg-swiss-red h-full w-1/3 animate-pulse"
                />

              </div>

              <div className="flex justify-between text-[9px] font-mono text-warm-gray">

                <span>
                  BACKEND PROCESSING
                </span>

                <span>
                  PLEASE WAIT
                </span>

              </div>

            </div>

          </div>
        )}

        {/* =====================================================
            STEP 7 — REAL COMPLETION
        ===================================================== */}

        {step === 7 && (
          <div className="space-y-6 text-center py-6 animate-slide-down">

            <div className="w-12 h-12 rounded-none border border-emerald-600 flex items-center justify-center bg-emerald-50 text-emerald-600 mx-auto">

              <CheckCircle2 className="w-6 h-6" />

            </div>

            <div className="space-y-2">

              <h3 className="text-xs font-mono uppercase tracking-widest text-emerald-600 font-bold">
                Vector DB Operational
              </h3>

              <h1 className="text-2xl font-black uppercase tracking-tight text-near-black">
                Second Brain is Ready
              </h1>

              <p className="text-sm text-stone-700 dark:text-stone-300 max-w-sm mx-auto font-light leading-relaxed">
                We successfully indexed{' '}
                <strong>{totalDocuments}</strong>{' '}
                Notion {totalDocuments === 1 ? 'page' : 'pages'} and generated{' '}
                <strong>{totalChunks}</strong>{' '}
                semantic chunks.
              </p>

            </div>

            {/* =================================================
                REAL SYNC SUMMARY
            ================================================= */}

            <div className="border border-border-subtle p-4 bg-warm-card/30 max-w-xs mx-auto text-left font-mono text-[10px] space-y-1">

              <div>
                CONNECTOR: Notion Sync
              </div>

              <div>
                DOCUMENTS: {totalDocuments}
              </div>

              <div>
                VECTOR CHUNKS: {totalChunks}
              </div>

              <div>
                EMBEDDING MODEL: BAAI/bge-small-en-v1.5
              </div>

              <div>
                VECTOR STORE: ChromaDB
              </div>

              <div>
                DISTANCE MODEL: Cosine Similarity
              </div>

            </div>

            {/* =================================================
                ENTER DASHBOARD
            ================================================= */}

            <div className="pt-4">

              <button
                onClick={handleFinishOnboarding}
                className="px-6 py-2.5 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors flex items-center gap-2 mx-auto"
              >

                <span>
                  Enter Second Brain
                </span>

                <ArrowRight className="w-3.5 h-3.5" />

              </button>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}