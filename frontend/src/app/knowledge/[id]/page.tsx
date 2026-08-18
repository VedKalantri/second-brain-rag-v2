'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  Suspense,
} from 'react';
import {
  useParams,
  useRouter,
  useSearchParams,
} from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  Brain,
  Calendar,
  Database,
  HardDrive,
  Layers,
} from 'lucide-react';

import { getNoteById } from '@/lib/api/notes';
import { Note } from '@/types';

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type ChunkPosition = {
  start: number;
  end: number;
};


/* -------------------------------------------------------------------------- */
/* Normalization                                                              */
/* -------------------------------------------------------------------------- */

/*
 * RAG chunks and the stored document can differ slightly in whitespace.
 *
 * Example:
 *
 * RAG:
 *   Docker\ncontainers
 *
 * Document:
 *   Docker containers
 *
 * We therefore normalize whitespace while keeping a mapping back to the
 * original document positions.
 */
function normalizeWithPositions(text: string) {
  let normalized = '';
  const positions: number[] = [];

  let pendingWhitespace = false;
  let pendingWhitespaceStart = -1;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (/\s/.test(char)) {
      if (!pendingWhitespace) {
        pendingWhitespace = true;
        pendingWhitespaceStart = i;
      }

      continue;
    }

    if (pendingWhitespace && normalized.length > 0) {
      normalized += ' ';
      positions.push(pendingWhitespaceStart);
    }

    pendingWhitespace = false;
    pendingWhitespaceStart = -1;

    normalized += char;
    positions.push(i);
  }

  return {
    normalized,
    positions,
  };
}

/* -------------------------------------------------------------------------- */
/* Exact retrieved-chunk locator                                              */
/* -------------------------------------------------------------------------- */

function findChunkPosition(
  documentText: string,
  chunkText: string
): ChunkPosition | null {
  if (!documentText || !chunkText.trim()) {
    return null;
  }

  const documentNormalized = normalizeWithPositions(documentText);
  const chunkNormalized = chunkText.replace(/\s+/g, ' ').trim();

  if (!chunkNormalized) {
    return null;
  }

  const matchIndex = documentNormalized.normalized.indexOf(
    chunkNormalized
  );

  /*
   * Never guess when the exact retrieved chunk cannot be located.
   * Guessing was the source of the random/unrelated highlights.
   */
  if (matchIndex === -1) {
    return null;
  }

  const normalizedEnd =
    matchIndex + chunkNormalized.length - 1;

  const startOriginal =
    documentNormalized.positions[matchIndex];

  const endOriginal =
    documentNormalized.positions[normalizedEnd];

  if (
    startOriginal === undefined ||
    endOriginal === undefined
  ) {
    return null;
  }

  return {
    start: startOriginal,
    end: endOriginal + 1,
  };
}

/* -------------------------------------------------------------------------- */
/* Highlight renderer                                                         */
/* -------------------------------------------------------------------------- */

function HighlightedLine({
  text,
  lineStart,
  chunkPosition,
  highlightRef,
  attachRef,
}: {
  text: string;
  lineStart: number;
  chunkPosition: ChunkPosition | null;
  highlightRef: React.RefObject<HTMLElement | null>;
  attachRef: boolean;
}) {
  if (!chunkPosition) {
    return <>{text}</>;
  }

  const lineEnd =
    lineStart + text.length;

  if (
    lineEnd <= chunkPosition.start ||
    lineStart >= chunkPosition.end
  ) {
    return <>{text}</>;
  }

  const localStart =
    Math.max(
      0,
      chunkPosition.start -
        lineStart
    );

  const localEnd =
    Math.min(
      text.length,
      chunkPosition.end -
        lineStart
    );

  const before =
    text.slice(
      0,
      localStart
    );

  const selected =
    text.slice(
      localStart,
      localEnd
    );

  const after =
    text.slice(localEnd);

  return (
    <>
      {before}

      <mark
        ref={
          attachRef
            ? highlightRef
            : undefined
        }
        className="
          bg-[#7f3027]/20
          text-near-black
          px-[3px]
          py-[1px]
          rounded-[3px]
          box-decoration-clone
          ring-1
          ring-[#a94438]/35
          shadow-[0_0_0_1px_rgba(169,68,56,0.10)]
        "
      >
        {selected}
      </mark>

      {after}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Note content                                                               */
/* -------------------------------------------------------------------------- */

function ParsedNoteContent({
  text,
  chunkPosition,
  highlightRef,
}: {
  text: string;
  chunkPosition: ChunkPosition | null;
  highlightRef: React.RefObject<HTMLElement | null>;
}) {
  if (!text) {
    return null;
  }

  const lines =
    text.split('\n');

  let currentOffset = 0;
  let refAttached = false;

  return (
    <div className="space-y-4 text-charcoal leading-relaxed font-sans text-sm md:text-base max-w-none">
      {lines.map(
        (line, idx) => {
          const lineStart =
            currentOffset;

          const lineEnd =
            lineStart +
            line.length;

          currentOffset =
            lineEnd + 1;

          const isHighlighted =
            chunkPosition !== null &&
            lineEnd >
              chunkPosition.start &&
            lineStart <
              chunkPosition.end;

          const attachRef =
            isHighlighted &&
            !refAttached;

          if (attachRef) {
            refAttached = true;
          }

          const content = (
            <HighlightedLine
              text={line}
              lineStart={lineStart}
              chunkPosition={
                chunkPosition
              }
              highlightRef={
                highlightRef
              }
              attachRef={
                attachRef
              }
            />
          );

          if (line.startsWith('### ')) {
            return (
              <h4
                key={idx}
                className="text-base md:text-lg font-bold text-near-black pt-4 pb-1"
              >
                {content}
              </h4>
            );
          }

          if (line.startsWith('## ')) {
            return (
              <h3
                key={idx}
                className="text-lg md:text-xl font-bold text-near-black pt-5 pb-1.5 border-b border-border-subtle/50"
              >
                {content}
              </h3>
            );
          }

          if (line.startsWith('# ')) {
            return (
              <h2
                key={idx}
                className="text-xl md:text-2xl font-bold text-near-black pt-6 pb-2"
              >
                {content}
              </h2>
            );
          }

          if (
            line.trim().startsWith('- ') ||
            line.trim().startsWith('* ')
          ) {
            return (
              <ul
                key={idx}
                className="list-disc pl-5 space-y-1 my-2"
              >
                <li>
                  {content}
                </li>
              </ul>
            );
          }

          const numbered =
            line
              .trim()
              .match(
                /^(\d+)\.\s(.*)/
              );

          if (numbered) {
            return (
              <ol
                key={idx}
                className="list-decimal pl-5 space-y-1 my-2"
              >
                <li
                  value={parseInt(
                    numbered[1],
                    10
                  )}
                >
                  {content}
                </li>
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
                key={idx}
                className="bg-warm-card border border-border-subtle p-3 my-2 font-mono text-xs overflow-x-auto text-near-black"
              >
                <code>
                  {content}
                </code>
              </pre>
            );
          }

          const boldParts =
            line.split(
              /\*\*(.*?)\*\*/g
            );

          if (
            boldParts.length > 1 &&
            !isHighlighted
          ) {
            return (
              <p
                key={idx}
                className="my-3"
              >
                {boldParts.map(
                  (
                    part,
                    partIndex
                  ) =>
                    partIndex %
                      2 ===
                    1 ? (
                      <strong
                        key={
                          partIndex
                        }
                        className="text-near-black font-semibold"
                      >
                        {
                          part
                        }
                      </strong>
                    ) : (
                      part
                    )
                )}
              </p>
            );
          }

          if (
            line.trim() === ''
          ) {
            return (
              <div
                key={idx}
                className="h-2"
              />
            );
          }

          return (
            <p
              key={idx}
              className="my-3"
            >
              {content}
            </p>
          );
        }
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

function NoteDetailContent() {
  const params =
    useParams();

  const searchParams =
    useSearchParams();

  const router =
    useRouter();

  const id =
    params.id as string;

  const chunkNumber =
    searchParams.get(
      'chunk'
    );

  const highlight =
    searchParams.get(
      'highlight'
    ) || '';

  const similarityParam =
    searchParams.get(
      'similarity'
    );

  const distanceParam =
    searchParams.get(
      'distance'
    );

  const [note, setNote] =
    useState<Note | null>(
      null
    );

  const [loading, setLoading] =
    useState(true);

  const [chunkLocated, setChunkLocated] =
    useState(false);

  const highlightRef =
    useRef<HTMLElement | null>(
      null
    );

  /* ---------------------------------------------------------------------- */
  /* Relevance                                                               */
  /* ---------------------------------------------------------------------- */

  const similarity = useMemo(() => {
    if (!similarityParam) {
      return null;
    }

    const parsed = Number(similarityParam);

    if (!Number.isFinite(parsed)) {
      return null;
    }

    return parsed;
  }, [similarityParam]);

  const cosineDistance = useMemo(() => {
    if (!distanceParam) {
      return null;
    }

    const parsed = Number(distanceParam);

    if (!Number.isFinite(parsed)) {
      return null;
    }

    return parsed;
  }, [distanceParam]);

  /* ---------------------------------------------------------------------- */
  /* Load note                                                               */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    setLoading(true);
    setChunkLocated(false);
    highlightRef.current =
      null;

    getNoteById(id)
      .then((result) => {
        if (!active) {
          return;
        }

        setNote(
          result || null
        );

        setLoading(false);
      })
      .catch((error) => {
        console.error(
          'Unable to load note:',
          error
        );

        if (active) {
          setNote(null);
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  /* ---------------------------------------------------------------------- */
  /* Locate exact retrieved chunk                                            */
  /* ---------------------------------------------------------------------- */

  const chunkPosition =
    useMemo(() => {
      if (
        !note ||
        !highlight
      ) {
        return null;
      }

      return findChunkPosition(
        note.content,
        highlight
      );
    }, [
      note,
      highlight,
    ]);

  /* ---------------------------------------------------------------------- */
  /* Scroll exact chunk to top                                               */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (
      loading ||
      !note ||
      !highlight
    ) {
      return;
    }

    /*
     * If the exact retrieved chunk cannot be found, we deliberately do not
     * highlight random text. That was the old behavior and it was wrong.
     */
    if (!chunkPosition) {
      setChunkLocated(
        false
      );
      return;
    }

    const timer =
      window.setTimeout(
        () => {
          const element =
            highlightRef.current;

          if (!element) {
            setChunkLocated(
              false
            );
            return;
          }

          setChunkLocated(
            true
          );

          const rect =
            element.getBoundingClientRect();

          const absoluteTop =
            window.scrollY +
            rect.top;

          /*
           * Keep the retrieved chunk below the page header instead of
           * leaving it halfway down the document.
           */
          const topOffset =
            105;

          window.scrollTo({
            top: Math.max(
              0,
              absoluteTop -
                topOffset
            ),
            behavior:
              'smooth',
          });
        },
        150
      );

    return () => {
      window.clearTimeout(
        timer
      );
    };
  }, [
    loading,
    note,
    highlight,
    chunkPosition,
  ]);

  /* ---------------------------------------------------------------------- */
  /* Loading                                                                 */
  /* ---------------------------------------------------------------------- */

  if (loading) {
    return (
      <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full space-y-6 animate-pulse">
        <div className="h-4 bg-border-subtle w-32" />
        <div className="h-8 bg-border-subtle w-3/4" />
        <div className="h-4 bg-border-subtle w-1/2" />

        <div className="border-t border-border-subtle pt-8 space-y-4">
          <div className="h-4 bg-border-subtle w-full" />
          <div className="h-4 bg-border-subtle w-5/6" />
          <div className="h-4 bg-border-subtle w-4/5" />
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Not found                                                               */
  /* ---------------------------------------------------------------------- */

  if (!note) {
    return (
      <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full text-center space-y-4">
        <h1 className="text-xl font-bold text-near-black">
          Document Not Found
        </h1>

        <p className="text-sm text-warm-gray">
          This document could not be located in your Second Brain indexes.
        </p>

        <Link
          href="/knowledge"
          className="text-xs text-swiss-red font-mono underline inline-block"
        >
          Return to Knowledge Browser
        </Link>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Main                                                                     */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full space-y-8 animate-fade-in pb-20">

      {/* Navigation */}

      <div className="flex items-center justify-between border-b border-border-subtle pb-4">
        <button
          onClick={() =>
            router.back()
          }
          className="text-warm-gray hover:text-near-black text-xs font-mono flex items-center gap-1.5 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />

          <span>
            Archive / {note.category}
          </span>
        </button>

        <button
          onClick={() =>
            router.push(
              `/ask?q=${encodeURIComponent(
                `What did I learn about ${note.title}?`
              )}`
            )
          }
          className="flex items-center gap-1.5 text-xs font-mono text-swiss-red hover:underline"
        >
          <Brain className="w-3.5 h-3.5" />

          <span>
            Query this document
          </span>
        </button>
      </div>

      {/* Retrieved source banner */}

      {highlight && (
        <div className="border border-border-subtle bg-warm-card px-5 py-4">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-5 items-center">

            <div className="flex items-center gap-3">
              <span
                className={`w-2 h-2 rounded-full flex-shrink-0 ${
                  chunkLocated
                    ? 'bg-emerald-500'
                    : chunkPosition
                      ? 'bg-swiss-red animate-pulse'
                      : 'bg-warm-gray'
                }`}
              />

              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-warm-gray">
                  Retrieved Source
                </div>

                <div className="text-sm font-semibold text-near-black mt-0.5">
                  Chunk {String(chunkNumber || '?').padStart(2, '0')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 md:border-l md:border-border-subtle md:pl-6">
              {similarity !== null && (
                <div>
                  <div className="text-[9px] font-mono uppercase tracking-widest text-warm-gray">
                    Vector Similarity
                  </div>
                  <div className="text-lg font-bold text-near-black">
                    {(similarity * 100).toFixed(1)}%
                  </div>
                </div>
              )}

              {cosineDistance !== null && (
                <div>
                  <div className="text-[9px] font-mono uppercase tracking-widest text-warm-gray">
                    Cosine Distance
                  </div>
                  <div className="text-sm font-semibold text-near-black">
                    {cosineDistance.toFixed(4)}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-border-subtle/60 text-[10px] font-mono text-warm-gray uppercase tracking-wider">
            {chunkLocated
              ? 'Retrieved chunk located and highlighted below'
              : chunkPosition
                ? 'Locating retrieved chunk...'
                : 'Retrieved chunk could not be located exactly'}
          </div>
        </div>
      )}

      {/* Main content */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

        {/* Reader */}

        <article className="lg:col-span-2 space-y-6">

          <header className="space-y-2">

            <span className="text-[10px] font-mono text-warm-gray uppercase tracking-widest block">
              {note.type}{' '}
              DOCUMENT
            </span>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-near-black leading-tight">
              {note.title}
            </h1>

          </header>

          <hr className="border-border-subtle" />

          <div className="prose prose-stone max-w-none pt-2">

            <ParsedNoteContent
              text={note.content}
              chunkPosition={
                chunkPosition
              }
              highlightRef={
                highlightRef
              }
            />

          </div>

        </article>

        {/* Metadata */}

        <aside className="border border-border-subtle p-6 bg-warm-card space-y-6 lg:sticky lg:top-6">

          <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray border-b border-border-subtle pb-2">
            Indexing Metadata
          </h3>

          <div className="space-y-4 text-xs">

            <div className="flex items-start gap-3">
              <HardDrive className="w-4 h-4 text-warm-gray flex-shrink-0 mt-0.5" />

              <div>
                <span className="text-[10px] font-mono text-warm-gray uppercase block">
                  Source Provider
                </span>

                <span className="font-semibold text-near-black">
                  {note.source}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Database className="w-4 h-4 text-warm-gray flex-shrink-0 mt-0.5" />

              <div>
                <span className="text-[10px] font-mono text-warm-gray uppercase block">
                  Index Status
                </span>

                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-emerald-600 rounded-full" />

                  <span className="font-semibold text-near-black">
                    Vector DB Indexed
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Layers className="w-4 h-4 text-warm-gray flex-shrink-0 mt-0.5" />

              <div>
                <span className="text-[10px] font-mono text-warm-gray uppercase block">
                  Embeddings Chunks
                </span>

                <span className="font-semibold text-near-black">
                  {note.indexed
                    ? `${note.chunksCount} chunks`
                    : '0 (Queued)'}
                </span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar className="w-4 h-4 text-warm-gray flex-shrink-0 mt-0.5" />

              <div>
                <span className="text-[10px] font-mono text-warm-gray uppercase block">
                  Indexing Dates
                </span>

                <span className="text-charcoal block">
                  Created:{' '}
                  {note.createdAt}
                </span>

                <span className="text-charcoal block">
                  Updated:{' '}
                  {note.updatedAt}
                </span>
              </div>
            </div>

          </div>

          <div className="pt-4 border-t border-border-subtle/60 text-[10px] font-mono text-warm-gray space-y-1">

            <div>
              NODE ID:{' '}
              {note.id}
            </div>

            {chunkNumber && (
              <div>
                RETRIEVED CHUNK:{' '}
                {chunkNumber}
              </div>
            )}

            {similarity !== null && (
              <div>
                VECTOR SIMILARITY:{' '}
                {(similarity * 100).toFixed(1)}
                %
              </div>
            )}

            {cosineDistance !== null && (
              <div>
                COSINE DISTANCE:{' '}
                {cosineDistance.toFixed(4)}
              </div>
            )}

            <div>
              DISTANCE THRESHOLD:{' '}
              &lt; 0.25
            </div>

          </div>

        </aside>

      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Suspense wrapper                                                           */
/* -------------------------------------------------------------------------- */

export default function NoteDetail() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full text-center py-24 text-xs text-warm-gray font-mono">
          Loading Document...
        </div>
      }
    >
      <NoteDetailContent />
    </Suspense>
  );
}
