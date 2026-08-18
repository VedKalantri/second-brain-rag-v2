'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { 
  Settings, 
  Database, 
  Brain, 
  User, 
  Check 
} from 'lucide-react';
import { cn } from '@/lib/utils';

type SectionTab = 'general' | 'knowledge' | 'ai' | 'account';

export default function SettingsPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<SectionTab>('general');
  const [saveSuccess, setSaveSuccess] = useState(false);
  
  // Settings States
  const [theme, setTheme] = useState<'light' | 'dark' | 'system'>(() => {
    if (typeof window !== 'undefined') {
      return (localStorage.getItem('sb_theme') || 'light') as 'light' | 'dark' | 'system';
    }
    return 'light';
  });
  const [language, setLanguage] = useState('English');
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [topK, setTopK] = useState(5);
  const [temperature, setTemperature] = useState(0.2);
  
  // Integrations status
  const [notionConnected, setNotionConnected] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('sb_notion_synced') === 'true';
    }
    return false;
  });
  const [gdriveConnected, setGdriveConnected] = useState(false);
  const [localConnected, setLocalConnected] = useState(true);
  const [localPath, setLocalPath] = useState('C:/Users/vedka/documents/second-brain-notes');

  const triggerSaveNotification = () => {
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2000);
  };

  const handleNotionToggle = () => {
    if (notionConnected) {
      // Disconnect Notion Sync
      localStorage.removeItem('sb_notion_synced');
      setNotionConnected(false);
      triggerSaveNotification();
      // Notify index loaders to clear mock entries
      window.dispatchEvent(new Event('sb-auth-change'));
    } else {
      // Send user to onboarding to link Notion pages
      router.push('/onboarding');
    }
  };

  return (
    <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full space-y-8 animate-fade-in pb-20">
      
      {/* Header section */}
      <header className="border-b border-border-subtle pb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-stone-400 text-xs font-mono uppercase tracking-widest">Configuration Center</h2>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-near-black font-sans">Settings</h1>
        </div>
        
        {saveSuccess && (
          <div className="text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 text-xs font-mono flex items-center gap-1.5 transition-opacity">
            <Check className="w-3.5 h-3.5" />
            <span>CHANGES COMMITTED</span>
          </div>
        )}
      </header>

      {/* Settings layout container */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
        
        {/* Settings Navigation Tabs */}
        <nav className="flex flex-row md:flex-col gap-1 border-b md:border-b-0 border-border-subtle pb-4 md:pb-0 md:border-r md:border-border-subtle md:pr-4 overflow-x-auto whitespace-nowrap scrollbar-none">
          <button
            onClick={() => setActiveTab('general')}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-left transition-colors border",
              activeTab === 'general' 
                ? "bg-near-black text-warm-bg border-near-black font-bold" 
                : "text-stone-600 border-transparent hover:bg-warm-card"
            )}
          >
            <Settings className="w-3.5 h-3.5" />
            <span>General</span>
          </button>
          <button
            onClick={() => setActiveTab('knowledge')}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-left transition-colors border",
              activeTab === 'knowledge' 
                ? "bg-near-black text-warm-bg border-near-black font-bold" 
                : "text-stone-600 border-transparent hover:bg-warm-card"
            )}
          >
            <Database className="w-3.5 h-3.5" />
            <span>Sources</span>
          </button>
          <button
            onClick={() => setActiveTab('ai')}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-left transition-colors border",
              activeTab === 'ai' 
                ? "bg-near-black text-warm-bg border-near-black font-bold" 
                : "text-stone-600 border-transparent hover:bg-warm-card"
            )}
          >
            <Brain className="w-3.5 h-3.5" />
            <span>AI Model</span>
          </button>
          <button
            onClick={() => setActiveTab('account')}
            className={cn(
              "flex items-center gap-2.5 px-3 py-2 text-xs font-mono uppercase tracking-wider text-left transition-colors border",
              activeTab === 'account' 
                ? "bg-near-black text-warm-bg border-near-black font-bold" 
                : "text-stone-600 border-transparent hover:bg-warm-card"
            )}
          >
            <User className="w-3.5 h-3.5" />
            <span>Account</span>
          </button>
        </nav>

        {/* Settings Workpanel */}
        <div className="md:col-span-3 bg-warm-bg border border-border-subtle p-6 md:p-8 space-y-6">
          
          {/* GENERAL TAB */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-near-black border-b border-border-subtle pb-2">General Settings</h3>
              
              {/* Theme Preference */}
              <div className="space-y-2">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Appearance Mode</label>
                <div className="grid grid-cols-3 gap-2 max-w-sm">
                  {(['light', 'dark', 'system'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => {
                        setTheme(t);
                        localStorage.setItem('sb_theme', t);
                        window.dispatchEvent(new Event('sb-theme-change'));
                        triggerSaveNotification();
                      }}
                      className={cn(
                        "py-2 px-3 text-xs border text-center transition-colors font-mono capitalize",
                        theme === t 
                          ? "border-near-black bg-near-black text-warm-bg font-semibold" 
                          : "border-border-medium bg-warm-card hover:bg-warm-card-hover text-stone-700"
                      )}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-warm-gray">System theme will synchronize with native OS appearance properties.</p>
              </div>

              {/* Language Settings */}
              <div className="space-y-2 max-w-sm">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Language</label>
                <select
                  value={language}
                  onChange={(e) => {
                    setLanguage(e.target.value);
                    triggerSaveNotification();
                  }}
                  className="w-full bg-warm-bg border border-border-medium px-3 py-2 text-sm text-near-black font-sans focus:border-near-black"
                >
                  <option value="English">English (US)</option>
                  <option value="German">Deutsch (Swiss)</option>
                  <option value="French">Français</option>
                  <option value="Japanese">日本語</option>
                </select>
              </div>
            </div>
          )}

          {/* KNOWLEDGE SOURCES TAB */}
          {activeTab === 'knowledge' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-near-black border-b border-border-subtle pb-2">Knowledge Sync Sources</h3>
              
              <div className="space-y-4 divide-y divide-border-subtle/50">
                {/* Notion Source */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-1">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-near-black block">Notion Integration</span>
                    <span className="text-[10px] text-warm-gray font-mono">
                      Status: {notionConnected ? 'Connected • Synced 4 pages' : 'Disconnected'}
                    </span>
                  </div>
                  <button
                    onClick={handleNotionToggle}
                    className={cn(
                      "px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-widest border transition-colors",
                      notionConnected 
                        ? "border-swiss-red hover:bg-red-50 text-swiss-red" 
                        : "border-near-black bg-near-black text-warm-bg"
                    )}
                  >
                    {notionConnected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* Google Drive Source */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-4">
                  <div className="space-y-0.5">
                    <span className="text-xs font-semibold text-near-black block">Google Drive Sync</span>
                    <span className="text-[10px] text-warm-gray font-mono">Status: Disconnected</span>
                  </div>
                  <button
                    onClick={() => {
                      setGdriveConnected(!gdriveConnected);
                      triggerSaveNotification();
                    }}
                    className={cn(
                      "px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-widest border transition-colors",
                      gdriveConnected 
                        ? "border-swiss-red hover:bg-red-50 text-swiss-red" 
                        : "border-near-black bg-near-black text-warm-bg"
                    )}
                  >
                    {gdriveConnected ? 'Disconnect' : 'Connect'}
                  </button>
                </div>

                {/* Local Filesystem Directory */}
                <div className="space-y-3 pt-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="space-y-0.5">
                      <span className="text-xs font-semibold text-near-black block">Local File System Index</span>
                      <span className="text-[10px] text-warm-gray font-mono">Status: Connected • Filewatcher active</span>
                    </div>
                    <button
                      onClick={() => {
                        setLocalConnected(!localConnected);
                        triggerSaveNotification();
                      }}
                      className={cn(
                        "px-3.5 py-1.5 text-[10px] font-mono uppercase tracking-widest border transition-colors",
                        localConnected 
                          ? "border-swiss-red hover:bg-red-50 text-swiss-red" 
                          : "border-near-black bg-near-black text-warm-bg"
                      )}
                    >
                      {localConnected ? 'Disable Watcher' : 'Enable Watcher'}
                    </button>
                  </div>
                  
                  {localConnected && (
                    <div className="space-y-1 max-w-md pt-1">
                      <label className="text-[9px] font-mono text-warm-gray uppercase tracking-wider block">Local Watch Folder Path</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={localPath}
                          onChange={(e) => setLocalPath(e.target.value)}
                          className="flex-1 bg-warm-bg border border-border-medium px-3 py-1.5 text-xs text-near-black font-mono focus:border-near-black"
                        />
                        <button
                          onClick={triggerSaveNotification}
                          className="px-3 bg-warm-card border border-border-medium hover:border-near-black text-xs font-mono text-stone-700"
                        >
                          Update
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* AI MODEL & RETRIEVAL SETTINGS TAB */}
          {activeTab === 'ai' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-near-black border-b border-border-subtle pb-2">AI Model & Retrieval Settings</h3>
              
              {/* Model Select */}
              <div className="space-y-2 max-w-sm">
                <label className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Inference Engine</label>
                <select
                  value={selectedModel}
                  onChange={(e) => {
                    setSelectedModel(e.target.value);
                    triggerSaveNotification();
                  }}
                  className="w-full bg-warm-bg border border-border-medium px-3 py-2 text-sm text-near-black font-sans focus:border-near-black"
                >
                  <option value="gpt-4o">GPT-4o (High precision)</option>
                  <option value="gpt-4o-mini">GPT-4o-Mini (Balanced speed)</option>
                  <option value="claude-3-5-sonnet">Claude 3.5 Sonnet (Analytical)</option>
                  <option value="gemini-1-5-pro">Gemini 1.5 Pro (Wide context window)</option>
                </select>
              </div>

              {/* Retrieval Limit (top-k) */}
              <div className="space-y-2 max-w-sm">
                <div className="flex justify-between text-[10px] font-mono text-warm-gray uppercase tracking-wider">
                  <span>Retrieve Limit (Top-K Chunks)</span>
                  <span className="text-near-black font-bold font-mono">{topK} chunks</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="15"
                  value={topK}
                  onChange={(e) => {
                    setTopK(parseInt(e.target.value));
                    triggerSaveNotification();
                  }}
                  className="w-full accent-near-black cursor-pointer bg-border-medium h-1"
                />
                <p className="text-[10px] text-warm-gray">Limits the total vector partitions embedded into the prompt context.</p>
              </div>

              {/* Retrieval Temperature */}
              <div className="space-y-2 max-w-sm">
                <div className="flex justify-between text-[10px] font-mono text-warm-gray uppercase tracking-wider">
                  <span>LLM Temperature</span>
                  <span className="text-near-black font-bold font-mono">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={temperature}
                  onChange={(e) => {
                    setTemperature(parseFloat(e.target.value));
                    triggerSaveNotification();
                  }}
                  className="w-full accent-near-black cursor-pointer bg-border-medium h-1"
                />
                <p className="text-[10px] text-warm-gray">Lower values reduce creativity to ensure highly literal, factual document references.</p>
              </div>
            </div>
          )}

          {/* ACCOUNT SETTINGS TAB */}
          {activeTab === 'account' && (
            <div className="space-y-6">
              <h3 className="text-sm font-bold text-near-black border-b border-border-subtle pb-2">Profile Details</h3>
              
              <div className="space-y-4 max-w-sm">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-near-black text-warm-bg border border-near-black flex items-center justify-center text-sm font-bold">
                    V
                  </div>
                  <div>
                    <span className="text-sm font-bold text-near-black block">Ved</span>
                    <span className="text-xs text-warm-gray block">ved@example.com</span>
                  </div>
                </div>

                <div className="pt-4 space-y-1">
                  <span className="text-[10px] font-mono text-warm-gray uppercase tracking-wider block">Security Level</span>
                  <span className="text-xs font-mono text-stone-700 block">Personal Sandbox Index</span>
                </div>

                <div className="pt-6">
                  <button
                    onClick={() => alert('Mock logout executed')}
                    className="px-4 py-2 border border-swiss-red text-swiss-red hover:bg-red-50 text-xs font-mono uppercase tracking-widest transition-colors"
                  >
                    Logout Account
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
