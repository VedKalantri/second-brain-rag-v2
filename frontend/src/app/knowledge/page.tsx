'use client';

import { useState, useEffect, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { getNotes, createNote, deleteNote } from '@/lib/api/notes';
import { Note } from '@/types';
import { cn } from '@/lib/utils';
import { 
  Search, 
  Plus, 
  ArrowUpDown, 
  X,
  Trash2
} from 'lucide-react';
import Link from 'next/link';

function KnowledgeBrowserContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedType, setSelectedType] = useState<'All' | 'Note' | 'Document'>('All');
  const [sortBy, setSortBy] = useState<'updated' | 'title'>('updated');
  
  // Note creation form state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Personal');
  const [newContent, setNewContent] = useState('');
  const [newSource, setNewSource] = useState('Local Notes');
  const [formSubmitting, setFormSubmitting] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  // Load notes initially
  useEffect(() => {
    getNotes().then(res => {
      setNotes(res);
      setLoading(false);
    });
  }, []);

  const refreshNotesList = () => {
    getNotes().then(res => {
      setNotes(res);
    });
  };

  // Monitor URL parameter ?new=true to toggle form
  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      setTimeout(() => {
        setShowAddForm(true);
      }, 0);
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
  }, [searchParams]);

  // Extract unique categories
  const categories = ['All', ...Array.from(new Set(notes.map(n => n.category)))];

  // Filter notes
  const filteredNotes = notes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(search.toLowerCase()) || 
                          note.content.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || note.category === selectedCategory;
    const matchesType = selectedType === 'All' || note.type === selectedType;
    return matchesSearch && matchesCategory && matchesType;
  });

  // Sort notes
  const sortedNotes = [...filteredNotes].sort((a, b) => {
    if (sortBy === 'title') {
      return a.title.localeCompare(b.title);
    }
    // Simple mock relative order: if "Just now" or "hours ago" is higher priority
    const getWeight = (timeStr: string) => {
      const s = timeStr.toLowerCase();
      if (s.includes('now')) return 100;
      if (s.includes('hour')) return 50;
      if (s.includes('yesterday')) return 10;
      if (s.includes('days')) return 5;
      return 1;
    };
    return getWeight(b.updatedAt) - getWeight(a.updatedAt);
  });

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setFormSubmitting(true);
    
    try {
      await createNote(newTitle, newCategory, newContent, newSource);
      // Reset form
      setNewTitle('');
      setNewContent('');
      setShowAddForm(false);
      
      // Clear "?new" url param
      if (searchParams.get('new')) {
        router.replace('/knowledge');
      }
      
      // Reload list
      refreshNotesList();
    } catch (err) {
      console.error(err);
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault(); // Stop click bubbling to link navigation
    if (confirm('Are you sure you want to delete this knowledge entry?')) {
      await deleteNote(id);
      refreshNotesList();
    }
  };

  return (
    <div className="flex-1 p-6 md:p-12 max-w-6xl mx-auto w-full space-y-8 animate-fade-in pb-20">
      
      {/* Header section */}
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border-subtle pb-6">
        <div className="space-y-1">
          <h2 className="text-stone-400 text-xs font-mono uppercase tracking-widest">Document Registry</h2>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-near-black font-sans">Knowledge Browser</h1>
        </div>
        <button
          onClick={() => setShowAddForm(prev => !prev)}
          className="self-start flex items-center gap-2 px-4 py-2 bg-near-black text-warm-bg text-xs font-mono uppercase tracking-wider hover:bg-near-black/90 transition-colors"
        >
          {showAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showAddForm ? 'Cancel Editor' : 'Index Document'}</span>
        </button>
      </header>

      {/* Slide down note creator form */}
      {showAddForm && (
        <div 
          ref={formRef}
          className="bg-warm-card border border-near-black p-6 space-y-6 animate-slide-down"
        >
          <div className="border-b border-border-subtle pb-3">
            <h3 className="text-xs font-mono uppercase tracking-widest text-warm-gray">Direct Storage Ingest</h3>
            <h4 className="text-sm font-semibold text-near-black mt-1">Compose New Knowledge Item</h4>
          </div>
          
          <form onSubmit={handleCreateNote} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-1">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Document Title</label>
                <input
                  type="text"
                  placeholder="e.g. PostgreSQL Partitioning Rules"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full bg-warm-bg border border-border-medium px-3 py-2 text-sm text-near-black font-sans focus:border-near-black"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="w-full bg-warm-bg border border-border-medium px-3 py-2 text-sm text-near-black font-sans focus:border-near-black"
                >
                  <option value="Personal">Personal</option>
                  <option value="Work">Work</option>
                  <option value="Ideas">Ideas</option>
                  <option value="Study">Study</option>
                  <option value="Finance">Finance</option>
                  <option value="Travel">Travel</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Source Node</label>
                <select
                  value={newSource}
                  onChange={(e) => setNewSource(e.target.value)}
                  className="w-full bg-warm-bg border border-border-medium px-3 py-2 text-sm text-near-black font-sans focus:border-near-black"
                >
                  <option value="Local Notes">Local Notes</option>
                  <option value="Notion Sync">Notion Sync</option>
                  <option value="Obsidian Sync">Obsidian Sync</option>
                  <option value="Google Drive Sync">Google Drive Sync</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Document Content (Markdown friendly)</label>
              <textarea
                placeholder="Write your note body content..."
                rows={6}
                value={newContent}
                onChange={(e) => setNewContent(e.target.value)}
                required
                className="w-full bg-warm-bg border border-border-medium px-3 py-2.5 text-sm text-near-black font-mono focus:border-near-black"
              />
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={formSubmitting}
                className="px-6 py-2.5 bg-near-black hover:bg-near-black/90 disabled:opacity-50 text-warm-bg text-xs font-mono uppercase tracking-widest transition-colors"
              >
                {formSubmitting ? 'Syncing into VectorDB...' : 'Commit & Index'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Filter & Listing layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Left Side Filters (Desktop Drawer) */}
        <aside className="space-y-6 lg:border-r lg:border-border-subtle lg:pr-6">
          
          {/* Category Filter */}
          <div className="space-y-2">
            <h4 className="text-[10px] uppercase font-mono tracking-widest text-warm-gray border-b border-border-subtle pb-1">
              Categories
            </h4>
            <div className="flex flex-wrap lg:flex-col gap-1.5 pt-1.5">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "text-left text-xs px-2.5 py-1.5 transition-colors border",
                    selectedCategory === cat 
                      ? "bg-near-black text-warm-bg border-near-black font-semibold" 
                      : "text-warm-gray border-transparent hover:bg-warm-card"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Type Filter */}
          <div className="space-y-2">
            <h4 className="text-[10px] uppercase font-mono tracking-widest text-warm-gray border-b border-border-subtle pb-1">
              File Types
            </h4>
            <div className="flex flex-wrap lg:flex-col gap-1.5 pt-1.5">
              {(['All', 'Note', 'Document'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setSelectedType(t)}
                  className={cn(
                    "text-left text-xs px-2.5 py-1.5 transition-colors border",
                    selectedType === t 
                      ? "bg-near-black text-warm-bg border-near-black font-semibold" 
                      : "text-warm-gray border-transparent hover:bg-warm-card"
                  )}
                >
                  {t}s
                </button>
              ))}
            </div>
          </div>

        </aside>

        {/* Right Side Search & Table List */}
        <div className="lg:col-span-3 space-y-4">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="flex-1 relative">
              <input
                type="text"
                placeholder="Search archive..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-warm-bg border border-border-medium px-3.5 py-2 pl-9 text-xs text-near-black font-sans focus:border-near-black"
              />
              <Search className="w-3.5 h-3.5 text-warm-gray absolute left-3 top-2.5" />
            </div>

            {/* Sorting controls */}
            <div className="flex items-center gap-2 bg-warm-card border border-border-subtle px-3 py-1.5 text-xs text-charcoal font-mono">
              <ArrowUpDown className="w-3 h-3 text-warm-gray" />
              <span>Sort by:</span>
              <button 
                onClick={() => setSortBy('updated')}
                className={cn("hover:text-near-black", sortBy === 'updated' ? 'font-bold underline text-near-black' : 'text-warm-gray')}
              >
                Updated
              </button>
              <span className="text-border-medium/60">|</span>
              <button 
                onClick={() => setSortBy('title')}
                className={cn("hover:text-near-black", sortBy === 'title' ? 'font-bold underline text-near-black' : 'text-warm-gray')}
              >
                Name
              </button>
            </div>
          </div>

          {/* Table Listing */}
          <div className="border border-border-subtle overflow-x-auto bg-warm-bg">
            <table className="w-full border-collapse text-left min-w-[500px]">
              <thead>
                <tr className="bg-warm-card border-b border-border-subtle text-[10px] font-mono uppercase tracking-widest text-warm-gray">
                  <th className="py-3 px-4 font-semibold">Document Name</th>
                  <th className="py-3 px-4 font-semibold">Category</th>
                  <th className="py-3 px-4 font-semibold">Source Link</th>
                  <th className="py-3 px-4 font-semibold">Updated</th>
                  <th className="py-3 px-4 font-semibold">Indexing</th>
                  <th className="py-3 px-4 text-right"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle/50 text-xs">
                {loading ? (
                  [1, 2, 3, 4].map(n => (
                    <tr key={n} className="animate-pulse">
                      <td className="py-4 px-4"><div className="h-3.5 bg-border-subtle w-48"></div></td>
                      <td className="py-4 px-4"><div className="h-3 bg-border-subtle w-16"></div></td>
                      <td className="py-4 px-4"><div className="h-3 bg-border-subtle w-24"></div></td>
                      <td className="py-4 px-4"><div className="h-3 bg-border-subtle w-16"></div></td>
                      <td className="py-4 px-4"><div className="h-3.5 bg-border-subtle w-12 rounded-full"></div></td>
                      <td className="py-4 px-4"></td>
                    </tr>
                  ))
                ) : sortedNotes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 px-4 text-center text-warm-gray font-mono">
                      Your Second Brain is empty.<br/>
                      <span className="text-[10px] mt-1 block">Connect a source or add your first note to start building your knowledge base.</span>
                    </td>
                  </tr>
                ) : (
                  sortedNotes.map(note => (
                    <tr 
                      key={note.id} 
                      className="hover:bg-warm-card/30 group transition-colors"
                    >
                      <td className="py-3.5 px-4 font-medium text-near-black">
                        <Link href={`/knowledge/${note.id}`} className="hover:text-swiss-red block transition-colors truncate max-w-[220px]">
                          {note.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 text-charcoal font-sans">
                        <span className="px-1.5 py-0.5 border border-border-subtle bg-warm-card text-[10px]">
                          {note.category}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-warm-gray font-mono text-[10px]">
                        {note.source}
                      </td>
                      <td className="py-3.5 px-4 text-warm-gray font-mono text-[10px]">
                        {note.updatedAt}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span className={cn(
                            "w-1.5 h-1.5 rounded-full inline-block",
                            note.indexed ? "bg-emerald-600" : "bg-border-medium"
                          )} />
                          <span className={cn(
                            "font-mono text-[10px]",
                            note.indexed ? "text-emerald-600 dark:text-emerald-500" : "text-warm-gray"
                          )}>
                            {note.indexed ? `Indexed (${note.chunksCount})` : 'Queue'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => handleDelete(note.id, e)}
                          className="p-1.5 text-warm-gray hover:text-swiss-red hover:bg-near-black/5 transition-colors cursor-pointer"
                          title="Delete from brain"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between text-[10px] text-warm-gray font-mono px-1">
            <span>Showing {sortedNotes.length} of {notes.length} index nodes</span>
            <span>VectorDB: ACTIVE</span>
          </div>

        </div>

      </div>
    </div>
  );
}

export default function KnowledgeBrowser() {
  return (
    <Suspense fallback={
      <div className="flex-1 p-6 md:p-12 max-w-6xl mx-auto w-full text-center py-24 text-xs text-warm-gray font-mono">
        Loading Document Registry...
      </div>
    }>
      <KnowledgeBrowserContent />
    </Suspense>
  );
}
