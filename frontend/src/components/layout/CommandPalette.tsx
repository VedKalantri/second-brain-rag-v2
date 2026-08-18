'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Archive, Clock, SlidersHorizontal, Grid3X3, Plus, X } from 'lucide-react';
import { getNotes } from '@/lib/api/notes';
import { Note } from '@/types';
import { cn } from '@/lib/utils';

export default function CommandPalette() {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notes, setNotes] = useState<Note[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();
  const modalRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Fetch notes list when modal opens
  useEffect(() => {
    if (isOpen) {
      getNotes().then(res => setNotes(res));
      setTimeout(() => {
        setSearch('');
        setSelectedIndex(0);
        inputRef.current?.focus();
      }, 50);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
  }, [isOpen]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Command palette options
  const defaultCommands = [
    { id: 'nav-dashboard', label: 'Go to Dashboard', icon: Grid3X3, action: () => router.push('/dashboard') },
    { id: 'nav-ask', label: 'Go to Ask Second Brain', icon: Search, action: () => router.push('/ask') },
    { id: 'nav-knowledge', label: 'Go to Knowledge Browser', icon: Archive, action: () => router.push('/knowledge') },
    { id: 'nav-activity', label: 'Go to Activity Timeline', icon: Clock, action: () => router.push('/activity') },
    { id: 'nav-settings', label: 'Go to Settings', icon: SlidersHorizontal, action: () => router.push('/settings') },
    { id: 'action-add', label: 'Create New Note...', icon: Plus, action: () => { router.push('/knowledge?new=true'); } },
  ];

  // Filtered lists
  const filteredCommands = defaultCommands.filter(cmd => 
    cmd.label.toLowerCase().includes(search.toLowerCase())
  );

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(search.toLowerCase()) ||
    note.category.toLowerCase().includes(search.toLowerCase())
  );

  const totalItems = filteredCommands.length + filteredNotes.length;

  // Keyboard navigation inside list
  const handleListKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % totalItems);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + totalItems) % totalItems);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executeSelection();
    }
  };

  const executeSelection = () => {
    if (selectedIndex < filteredCommands.length) {
      filteredCommands[selectedIndex].action();
    } else {
      const noteIndex = selectedIndex - filteredCommands.length;
      const note = filteredNotes[noteIndex];
      router.push(`/knowledge/${note.id}`);
    }
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-stone-900/30 backdrop-blur-[2px] flex items-start justify-center pt-24 px-4 z-50 animate-fade-in">
      <div 
        ref={modalRef}
        className="w-full max-w-lg bg-warm-bg border border-near-black shadow-lg rounded-none overflow-hidden flex flex-col h-[400px]"
        onKeyDown={handleListKeyDown}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border-subtle bg-warm-bg">
          <Search className="w-4 h-4 text-warm-gray" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search notes..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            className="flex-1 bg-transparent border-0 text-near-black text-sm outline-none placeholder:text-warm-gray"
          />
          <button 
            onClick={() => setIsOpen(false)}
            className="p-1 text-warm-gray hover:text-near-black hover:bg-warm-card border border-transparent"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-2 space-y-4">
          {/* Navigation Commands */}
          {filteredCommands.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] uppercase font-mono tracking-widest text-warm-gray">
                Commands
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = idx === selectedIndex;
                  return (
                    <button
                      key={cmd.id}
                      onClick={() => {
                        cmd.action();
                        setIsOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={cn(
                        "w-full text-left flex items-center gap-3 px-3 py-2 text-xs transition-colors",
                        isSelected 
                          ? "bg-near-black text-warm-bg" 
                          : "text-stone-700 hover:bg-warm-card"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{cmd.label}</span>
                      {isSelected && (
                        <span className="ml-auto text-[9px] font-mono opacity-80">Enter</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Notes & Docs Search */}
          {filteredNotes.length > 0 && (
            <div>
              <div className="px-3 py-1.5 text-[10px] uppercase font-mono tracking-widest text-warm-gray">
                Knowledge Base
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredNotes.map((note, idx) => {
                  const cmdOffsetIdx = idx + filteredCommands.length;
                  const isSelected = cmdOffsetIdx === selectedIndex;
                  return (
                    <button
                      key={note.id}
                      onClick={() => {
                        router.push(`/knowledge/${note.id}`);
                        setIsOpen(false);
                      }}
                      onMouseEnter={() => setSelectedIndex(cmdOffsetIdx)}
                      className={cn(
                        "w-full text-left flex items-center justify-between px-3 py-2 text-xs transition-colors",
                        isSelected 
                          ? "bg-near-black text-warm-bg" 
                          : "text-stone-700 hover:bg-warm-card"
                      )}
                    >
                      <div className="flex items-center gap-3 truncate">
                        <Archive className="w-3.5 h-3.5 flex-shrink-0" />
                        <span className="truncate font-medium">{note.title}</span>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                        <span className={cn(
                          "text-[9px] font-mono px-1.5 py-0.5 border",
                          isSelected ? "border-warm-bg/30 text-warm-bg" : "border-border-subtle bg-warm-card text-warm-gray"
                        )}>
                          {note.category}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {totalItems === 0 && (
            <div className="py-12 text-center text-xs text-warm-gray">
              No commands or files matching &quot;{search}&quot;
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-warm-card border-t border-border-subtle px-4 py-2 flex items-center justify-between text-[10px] text-warm-gray font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
            <span>Esc Close</span>
          </div>
          <div>
            <span>Ctrl K</span>
          </div>
        </div>
      </div>
    </div>
  );
}
