'use client';

import { useState, useEffect } from 'react';
import { getActivityLogs, syncSource } from '@/lib/api/activity';
import { ActivityLog } from '@/types';
import { cn } from '@/lib/utils';
import { 
  Search, 
  PlusCircle, 
  RefreshCw, 
  Database,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

export default function ActivityTimeline() {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncingSource, setSyncingSource] = useState<string | null>(null);

  const fetchLogs = () => {
    getActivityLogs().then(res => {
      setLogs(res);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const handleSyncClick = async (source: string) => {
    setSyncingSource(source);
    try {
      await syncSource(source);
      // Refresh the timeline logs to display new sync item
      fetchLogs();
    } catch (err) {
      console.error(err);
    } finally {
      setSyncingSource(null);
    }
  };

  // Group logs by relative period (Today, Yesterday, Older)
  const getGroupedLogs = () => {
    const today: ActivityLog[] = [];
    const yesterday: ActivityLog[] = [];
    const older: ActivityLog[] = [];

    logs.forEach(log => {
      const ts = log.timestamp.toLowerCase();
      if (ts.includes('am') || ts.includes('pm') || ts.includes('now') || ts.includes('today')) {
        today.push(log);
      } else if (ts.includes('yesterday')) {
        yesterday.push(log);
      } else {
        older.push(log);
      }
    });

    return [
      { title: 'Today', items: today },
      { title: 'Yesterday', items: yesterday },
      { title: 'Previous Activity', items: older }
    ].filter(g => g.items.length > 0);
  };

  const getActionStyles = (action: ActivityLog['action']) => {
    switch (action) {
      case 'ask':
        return {
          color: 'text-blue-600 bg-blue-50 border-blue-200',
          label: 'INQUIRY',
          icon: Search
        };
      case 'add':
        return {
          color: 'text-emerald-600 bg-emerald-50 border-emerald-200',
          label: 'INDEXED',
          icon: PlusCircle
        };
      case 'sync':
        return {
          color: 'text-swiss-red bg-red-50 border-red-200',
          label: 'SYNCHRONIZED',
          icon: RefreshCw
        };
      default:
        return {
          color: 'text-stone-600 bg-stone-50 border-stone-200',
          label: 'SYSTEM',
          icon: Database
        };
    }
  };

  const groupedLogs = getGroupedLogs();

  return (
    <div className="flex-1 p-6 md:p-12 max-w-4xl mx-auto w-full space-y-8 animate-fade-in pb-20">
      
      {/* Header section */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <h2 className="text-stone-400 text-xs font-mono uppercase tracking-widest">System Logs</h2>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-near-black font-sans">Activity Timeline</h1>
        </div>

        {/* Quick actions for Syncs */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleSyncClick('Notion')}
            disabled={!!syncingSource}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-border-medium bg-warm-card hover:bg-warm-card-hover text-stone-700 text-[10px] font-mono uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("w-3 h-3", syncingSource === 'Notion' && "animate-spin text-swiss-red")} />
            <span>{syncingSource === 'Notion' ? 'Syncing...' : 'Sync Notion'}</span>
          </button>
          <button
            onClick={() => handleSyncClick('Google Drive')}
            disabled={!!syncingSource}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-border-medium bg-warm-card hover:bg-warm-card-hover text-stone-700 text-[10px] font-mono uppercase tracking-widest transition-colors disabled:opacity-50"
          >
            <RefreshCw className={cn("w-3 h-3", syncingSource === 'Google Drive' && "animate-spin text-swiss-red")} />
            <span>{syncingSource === 'Google Drive' ? 'Sync GDrive' : 'Sync GDrive'}</span>
          </button>
        </div>
      </header>

      {/* Timeline List */}
      <div className="space-y-8">
        {loading ? (
          [1, 2, 3].map(n => (
            <div key={n} className="space-y-4 animate-pulse">
              <div className="h-4 bg-border-subtle w-24"></div>
              <div className="pl-6 border-l border-border-subtle space-y-4">
                <div className="h-12 bg-border-subtle w-full"></div>
                <div className="h-12 bg-border-subtle w-full"></div>
              </div>
            </div>
          ))
        ) : groupedLogs.length === 0 ? (
          <div className="py-12 border border-border-subtle text-center text-warm-gray font-mono text-xs bg-warm-bg">
            No system actions recorded.
          </div>
        ) : (
          groupedLogs.map(group => (
            <div key={group.title} className="space-y-4">
              <h3 className="text-xs font-mono text-near-black uppercase tracking-widest font-semibold">
                {group.title}
              </h3>
              
              <div className="relative pl-6 space-y-6">
                {/* Timeline vertical bar */}
                <div className="absolute left-[7.5px] top-2 bottom-2 w-[1px] bg-border-subtle" />

                {group.items.map(log => {
                  const styles = getActionStyles(log.action);
                  const Icon = styles.icon;

                  return (
                    <div key={log.id} className="relative flex flex-col md:flex-row md:items-start gap-3 group">
                      
                      {/* Timeline Node Icon dot */}
                      <div className="absolute -left-[24px] top-1 w-[16px] h-[16px] rounded-none border border-near-black bg-warm-bg flex items-center justify-center text-near-black z-10">
                        <Icon className="w-2.5 h-2.5" />
                      </div>

                      {/* Content block */}
                      <div className="flex-1 bg-warm-bg border border-border-subtle p-4 hover:border-near-black transition-colors duration-150">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-border-subtle/50 pb-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className={cn(
                              "text-[8px] font-mono px-1.5 py-0.5 border tracking-wider",
                              styles.color
                            )}>
                              {styles.label}
                            </span>
                            <span className="text-[10px] font-mono text-warm-gray">{log.timestamp}</span>
                          </div>
                          <span className="text-[9px] font-mono text-warm-gray">ID: {log.id}</span>
                        </div>

                        <div className="space-y-1">
                          <p className="text-xs font-semibold text-near-black">{log.description}</p>
                          {log.detail && (
                            <p className="text-xs text-stone-600 font-mono pl-2 border-l border-border-medium py-0.5">
                              {log.detail}
                            </p>
                          )}
                        </div>

                        {/* Interactive contextual footer */}
                        {log.action === 'ask' && (
                          <div className="mt-3 pt-2 border-t border-border-subtle/40 flex justify-end">
                            <Link 
                              href={`/ask?q=${encodeURIComponent(log.detail?.replace(/"/g, '') || '')}`}
                              className="text-[10px] font-mono text-swiss-red hover:underline flex items-center gap-1"
                            >
                              <span>Re-run inquiry</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>
                          </div>
                        )}
                        {log.action === 'add' && log.detail && (
                          <div className="mt-3 pt-2 border-t border-border-subtle/40 flex justify-end">
                            {/* Derive note URL from title inside quote */}
                            {(() => {
                              const titleMatch = log.detail.match(/"([^"]+)"/);
                              if (titleMatch) {
                                const noteId = titleMatch[1].toLowerCase().replace(/[^a-z0-9]+/g, '-');
                                return (
                                  <Link 
                                    href={`/knowledge/${noteId}`}
                                    className="text-[10px] font-mono text-swiss-red hover:underline flex items-center gap-1"
                                  >
                                    <span>Open Document</span>
                                    <ArrowRight className="w-3.5 h-3.5" />
                                  </Link>
                                );
                              }
                              return null;
                            })()}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
