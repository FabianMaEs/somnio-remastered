import React from 'react';
import { BookOpen, Calendar, BarChart3, Plus, Sparkles } from 'lucide-react';

export function BottomNav({ activeTab, setActiveTab, onOpenEditor }) {
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-night-950/90 backdrop-blur-xl border-t border-violet-900/30 px-6 py-2">
      <div className="flex items-center justify-between max-w-md mx-auto">
        <button
          onClick={() => setActiveTab('feed')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'feed' ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[11px] font-medium">Diario</span>
        </button>

        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'calendar' ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Calendar className="w-5 h-5" />
          <span className="text-[11px] font-medium">Calendario</span>
        </button>

        {/* Central Floating Action Button */}
        <button
          onClick={onOpenEditor}
          className="-mt-5 p-3.5 rounded-full bg-gradient-to-tr from-violet-600 to-indigo-500 text-white shadow-lg shadow-violet-600/50 border-2 border-night-950 active:scale-95 transition-transform"
        >
          <Plus className="w-6 h-6 stroke-[2.5]" />
        </button>

        <button
          onClick={() => setActiveTab('analytics')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'analytics' ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span className="text-[11px] font-medium">Analíticas</span>
        </button>

        <button
          onClick={() => setActiveTab('explore')}
          className={`flex flex-col items-center gap-1 transition-colors ${
            activeTab === 'explore' ? 'text-violet-400' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[11px] font-medium">Lúcido</span>
        </button>
      </div>
    </div>
  );
}
