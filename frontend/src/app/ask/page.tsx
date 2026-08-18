'use client';

import { useEffect, useRef, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import {
  Search,
  Brain,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from 'lucide-react';

import { askRAG } from '@/lib/api/rag';
import type { RAGResponse } from '@/types';

const RAG_NAV_STATE_KEY = 'sb_rag_navigation_state';

type ThinkingStep =
  | 'searching'
  | 'connecting'
  | 'synthesizing'
  | 'done';

/* -------------------------------------------------------------------------- */
/* Markdown renderer                                                          */
/* -------------------------------------------------------------------------- */

function ParsedResponse({ text }: { text: string }) {
  if (!text) return null;

  return (
    <div className="space-y-4 text-charcoal leading-relaxed font-sans text-sm md:text-base">
      {text.split('\n').map((line, index) => {
        if (line.startsWith('### ')) {
          return (
            <h4
              key={index}
              className="text-base md:text-lg font-bold text-near-black pt-4 pb-1"
            >
              {line.slice(4)}
            </h4>
          );
        }

        if (line.startsWith('## ')) {
          return (
            <h3
              key={index}
              className="text-lg md:text-xl font-bold text-near-black pt-5 pb-1.5 border-b border-border-subtle/50"
            >
              {line.slice(3)}
            </h3>
          );
        }

        if (line.startsWith('# ')) {
          return (
            <h2
              key={index}
              className="text-xl md:text-2xl font-bold text-near-black pt-6 pb-2"
            >
              {line.slice(2)}
            </h2>
          );
        }

        if (
          line.trim().startsWith('- ') ||
          line.trim().startsWith('* ')
        ) {
          return (
            <ul key={index} className="list-disc pl-5 my-2">
              <li>{line.replace(/^[\s*-]+/, '')}</li>
            </ul>
          );
        }

        const numbered = line.trim().match(/^(\d+)\.\s(.*)$/);

        if (numbered) {
          return (
            <ol key={index} className="list-decimal pl-5 my-2">
              <li value={Number(numbered[1])}>{numbered[2]}</li>
            </ol>
          );
        }

        if (
          line.startsWith('`') &&
          line.endsWith('`') &&
          line.length > 2
        ) {
          return (
            <pre
              key={index}
              className="bg-warm-card border border-border-subtle p-3 my-2 font-mono text-xs overflow-x-auto"
            >
              <code>{line.slice(1, -1)}</code>
            </pre>
          );
        }

        const parts = line.split(/\*\*(.*?)\*\*/g);

        if (parts.length > 1) {
          return (
            <p key={index} className="my-3">
              {parts.map((part, partIndex) =>
                partIndex % 2 === 1 ? (
                  <strong
                    key={partIndex}
                    className="font-semibold text-near-black"
                  >
                    {part}
                  </strong>
                ) : (
                  part
                )
              )}
            </p>
          );
        }

        if (!line.trim()) {
          return <div key={index} className="h-2" />;
        }

        return (
          <p key={index} className="my-3">
            {line}
          </p>
        );
      })}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Ask page                                                                   */
/* -------------------------------------------------------------------------- */

function saveNavigationState(
  searchQuery: string,
  ragResponse: RAGResponse
) {
  try {
    sessionStorage.setItem(
      RAG_NAV_STATE_KEY,
      JSON.stringify({
        query: searchQuery.trim().toLowerCase(),
        response: ragResponse,
      })
    );
  } catch {
    // Navigation restoration is only an optimization.
  }
}

function getNavigationState(
  searchQuery: string
): RAGResponse | null {
  try {
    const raw = sessionStorage.getItem(RAG_NAV_STATE_KEY);

    if (!raw) return null;

    const cached = JSON.parse(raw);

    if (
      cached?.query !== searchQuery.trim().toLowerCase() ||
      !cached?.response
    ) {
      return null;
    }

    return cached.response as RAGResponse;
  } catch {
    return null;
  }
}

function clearNavigationState() {
  try {
    sessionStorage.removeItem(RAG_NAV_STATE_KEY);
  } catch {
    // Ignore storage failures.
  }
}

function AskContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQuery);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<RAGResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [thinkingStep, setThinkingStep] =
    useState<ThinkingStep>('done');

  const lastRequestedQuery = useRef('');

  /* ---------------------------------------------------------------------- */
  /* RAG request                                                             */
  /* ---------------------------------------------------------------------- */

  const runQuery = async (value: string) => {
    const cleanQuery = value.trim();

    if (!cleanQuery) return;

    const normalized = cleanQuery.toLowerCase();

    lastRequestedQuery.current = normalized;

    // Always clear the previous result before starting a new analysis.
    // This prevents stale chunks/answers from appearing while the new
    // request is running.
    setResponse(null);
    setError(null);
    setLoading(true);
    setThinkingStep('searching');

    try {
      const result = await askRAG(
        cleanQuery,
        (step) => setThinkingStep(step)
      );

      // Ignore a late response if the user has already started another query.
      if (lastRequestedQuery.current !== normalized) {
        return;
      }

      setResponse(result);
      saveNavigationState(cleanQuery, result);
      setThinkingStep('done');
    } catch (err) {
      console.error('RAG request failed:', err);

      if (lastRequestedQuery.current !== normalized) {
        return;
      }

      setResponse(null);
      setError(
        'The brain was unable to retrieve a response. Please check your index integrations.'
      );
      setThinkingStep('done');
    } finally {
      if (lastRequestedQuery.current === normalized) {
        setLoading(false);
      }
    }
  };

  /* ---------------------------------------------------------------------- */
  /* URL query handling                                                      */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    const cleanQuery = initialQuery.trim();

    if (!cleanQuery) {
      return;
    }

    setQuery(cleanQuery);

    const normalized = cleanQuery.toLowerCase();

    // If this exact query is already being handled by handleSubmit,
    // do not fire a duplicate request.
    if (lastRequestedQuery.current === normalized) {
      return;
    }

    // Returning from /knowledge restores the already-computed result
    // instead of spending another Gemini request on the same query.
    const saved = getNavigationState(cleanQuery);

    if (saved) {
      lastRequestedQuery.current = normalized;
      setResponse(saved);
      setError(null);
      setLoading(false);
      setThinkingStep('done');
      return;
    }

    void runQuery(cleanQuery);
  }, [initialQuery]);

  /* ---------------------------------------------------------------------- */
  /* Submit                                                                  */
  /* ---------------------------------------------------------------------- */

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    const cleanQuery = query.trim();

    if (!cleanQuery || loading) return;

    clearNavigationState();

    router.replace(
      `/ask?q=${encodeURIComponent(cleanQuery)}`
    );

    void runQuery(cleanQuery);
  };

  const handleSuggestion = (value: string) => {
    setQuery(value);

    clearNavigationState();

    router.replace(
      `/ask?q=${encodeURIComponent(value)}`
    );

    void runQuery(value);
  };

  /* ---------------------------------------------------------------------- */
  /* Source ordering                                                         */
  /* ---------------------------------------------------------------------- */

  const orderedSources = response
    ? [...response.sources].sort(
        (a, b) => a.chunkNumber - b.chunkNumber
      )
    : [];

  /* ---------------------------------------------------------------------- */
  /* UI                                                                       */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full flex flex-col min-h-screen animate-fade-in pb-20">

      <div className="flex items-center gap-2 mb-6">
        <Link
          href="/dashboard"
          className="text-warm-gray hover:text-near-black text-xs font-mono flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to dashboard</span>
        </Link>
      </div>

      {/* Search bar */}

      <form onSubmit={handleSubmit} className="relative">
        <div className="flex items-center border border-near-black bg-warm-bg shadow-sm pl-4 pr-2.5 py-3">

          <Search className="w-4 h-4 text-warm-gray flex-shrink-0 mr-3" />

          <input
            type="text"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Ask anything..."
            disabled={loading}
            className="flex-1 bg-transparent border-none outline-none text-near-black text-sm md:text-base font-sans disabled:opacity-50"
          />

          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="px-4 py-2 bg-near-black hover:bg-near-black/90 text-warm-bg text-xs font-mono uppercase tracking-wider transition-colors disabled:opacity-30"
          >
            Analyze
          </button>

        </div>
      </form>

      <div className="flex-1 flex flex-col justify-start mt-8">

        {/* Loading */}

        {loading && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-6 max-w-md mx-auto">

            <div className="w-8 h-8 border border-near-black flex items-center justify-center bg-near-black text-warm-bg animate-pulse">
              <Brain className="w-4 h-4" />
            </div>

            <div className="space-y-2.5 font-mono text-xs text-warm-gray w-full">

              <div className="flex items-center justify-between border-b border-border-subtle pb-1.5">
                <span>01. Index Lookup</span>
                <span
                  className={
                    thinkingStep === 'searching'
                      ? 'text-swiss-red animate-pulse'
                      : 'text-emerald-600 font-semibold'
                  }
                >
                  {thinkingStep === 'searching'
                    ? 'ACTIVE'
                    : 'COMPLETE'}
                </span>
              </div>

              <div className="flex items-center justify-between border-b border-border-subtle pb-1.5">
                <span>02. Vector Linkages</span>
                <span
                  className={
                    thinkingStep === 'connecting'
                      ? 'text-swiss-red animate-pulse'
                      : thinkingStep === 'searching'
                        ? 'text-warm-gray'
                        : 'text-emerald-600 font-semibold'
                  }
                >
                  {thinkingStep === 'searching'
                    ? 'PENDING'
                    : thinkingStep === 'connecting'
                      ? 'ACTIVE'
                      : 'COMPLETE'}
                </span>
              </div>

              <div className="flex items-center justify-between pb-1.5">
                <span>03. Synthesis Compiler</span>
                <span
                  className={
                    thinkingStep === 'synthesizing'
                      ? 'text-swiss-red animate-pulse'
                      : thinkingStep === 'done'
                        ? 'text-emerald-600 font-semibold'
                        : 'text-warm-gray'
                  }
                >
                  {thinkingStep === 'synthesizing'
                    ? 'ACTIVE'
                    : thinkingStep === 'done'
                      ? 'COMPLETE'
                      : 'PENDING'}
                </span>
              </div>

            </div>
          </div>
        )}

        {/* Error */}

        {!loading && error && (
          <div className="p-4 bg-red-50 border border-swiss-red text-swiss-red text-sm flex items-start gap-3">
            <span className="font-bold">Error:</span>
            <span>{error}</span>
          </div>
        )}

        {/* Empty state */}

        {!loading && !response && !error && (
          <div className="py-12 space-y-8">

            <div className="space-y-2 border-b border-border-subtle pb-4">
              <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">
                Assistance Hub
              </h3>

              <h2 className="text-xl font-semibold text-near-black">
                Consult your Second Brain
              </h2>

              <p className="text-sm text-warm-gray font-light">
                Submit a query to search your indexed knowledge.
              </p>
            </div>

            <div className="space-y-3">
              <span className="text-[10px] uppercase font-mono tracking-widest text-warm-gray block">
                Suggested inquiries:
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  'What did I learn about Docker?',
                  'What did I learn about RAG?',
                  'What are my recent notes?',
                  'What did I work on recently?',
                ].map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() =>
                      handleSuggestion(suggestion)
                    }
                    className="text-left p-4 bg-warm-card hover:bg-warm-card-hover border border-border-subtle transition-all duration-150 group"
                  >
                    <span className="text-xs text-warm-gray font-mono block">
                      SECOND BRAIN
                    </span>

                    <span className="text-sm font-medium text-near-black mt-1 block group-hover:text-swiss-red">
                      &quot;{suggestion}&quot;
                    </span>
                  </button>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* Response */}

        {!loading && response && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

            {/* Answer */}

            <article className="lg:col-span-2 space-y-6">

              <div className="border-b border-border-subtle pb-4 flex items-center justify-between">

                <div>
                  <h3 className="text-[10px] font-mono uppercase tracking-widest text-swiss-red font-bold">
                    01 / SYNTHESIZED RESPONSE
                  </h3>

                  <h2 className="text-lg font-bold text-near-black mt-1 uppercase">
                    Grounded Answer
                  </h2>
                </div>

                <div className="flex items-center gap-1.5 text-[9px] text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 font-mono">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>FACT CHECKED</span>
                </div>

              </div>

              <div className="bg-warm-bg border border-border-subtle p-6 md:p-8">
                <ParsedResponse text={response.answer} />
              </div>

            </article>

            {/* Sources */}

            <aside className="space-y-4 lg:sticky lg:top-6">

              <div className="border-b border-border-subtle pb-2">
                <h3 className="text-[10px] font-mono uppercase tracking-widest text-warm-gray font-bold">
                  02 / VECTOR LINKAGES ({orderedSources.length})
                </h3>

                <p className="text-[9px] text-warm-gray font-mono mt-1">
                  Ordered by document sequence
                </p>
              </div>

              {orderedSources.length === 0 ? (
                <div className="p-4 bg-warm-card border border-border-subtle text-xs text-warm-gray text-center font-mono">
                  NO DIRECT CHUNKS RETRIEVED
                </div>
              ) : (
                <div className="space-y-4">

                  {orderedSources.map((src) => {
                    const orderNum = String(
                      src.chunkNumber
                    ).padStart(2, '0');

                    /*
                     * The numeric relevance is returned by the backend.
                     * The frontend only displays it as a percentage.
                     *
                     * Example:
                     * 0.912 -> 91.2%
                     */

                    const similarity = Number(
                      src.cosineSimilarity ??
                      src.relevance
                    );

                    const similarityPercent = (
                      Math.max(-1, Math.min(1, similarity)) * 100
                    ).toFixed(1);

                    return (
                      <Link
                        key={`${src.id}-${src.chunkNumber}`}
                        href={`/knowledge/${src.id}?chunk=${src.chunkNumber}&highlight=${encodeURIComponent(src.content)}&similarity=${encodeURIComponent(String(similarity))}&distance=${encodeURIComponent(String(src.cosineDistance ?? ''))}`}
                        className="block"
                      >
                        <div className="bg-warm-card border border-border-subtle hover:border-near-black p-4 transition-all duration-150 group">

                          <div className="flex flex-col gap-2">

                            <div className="flex items-start justify-between gap-3">

                              <span className="text-xl font-black font-mono text-border-medium/60 leading-none group-hover:text-swiss-red transition-colors">
                                {orderNum}
                              </span>

                              <div className="flex items-center gap-1.5 flex-shrink-0">

                                <span className="text-[8px] font-mono border border-border-medium px-1.5 py-0.5 bg-warm-bg text-near-black uppercase tracking-wider">
                                  VECTOR SIMILARITY
                                </span>

                                <span className="text-[8px] font-mono text-warm-gray">
                                  {similarityPercent}%
                                </span>

                              </div>

                            </div>

                            <div className="space-y-0.5">

                              <h4 className="text-xs font-bold text-near-black group-hover:text-swiss-red transition-colors truncate">
                                {src.title}
                              </h4>

                              <span className="text-[9px] text-warm-gray font-mono block">
                                {src.sourceType} • Chunk{' '}
                                {src.chunkNumber}
                              </span>

                            </div>

                          </div>

                          <blockquote className="mt-3 text-xs text-charcoal line-clamp-3 leading-relaxed border-l border-border-medium pl-2.5 italic">
                            &quot;{src.content}&quot;
                          </blockquote>

                          <div className="mt-3 flex items-center justify-between text-[10px] text-warm-gray font-mono pt-2 border-t border-border-subtle/50">

                            <span>
                              {src.updatedAt
                                ? `Updated ${src.updatedAt}`
                                : 'Indexed source'}
                            </span>

                            <span className="group-hover:text-swiss-red flex items-center gap-1">
                              View source
                              <ArrowRight className="w-3 h-3" />
                            </span>

                          </div>

                        </div>
                      </Link>
                    );
                  })}

                </div>
              )}

            </aside>

          </div>
        )}

      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page wrapper                                                               */
/* -------------------------------------------------------------------------- */

export default function AskPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full text-center py-24 text-xs text-warm-gray font-mono">
          Loading Research Workspace...
        </div>
      }
    >
      <AskContent />
    </Suspense>
  );
}