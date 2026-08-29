import React from 'react';
import { Sparkles, Moon, Volume2, Eye, EyeOff, ShieldCheck, Settings, Plus, Calendar, BarChart3, History } from 'lucide-react';

export function Header({
  activeTab,
  setActiveTab,
  onOpenEditor,
  onOpenAmbient,
  onOpenRealityCheck,
  onOpenSettings,
  onOpenFlashback,
  privacyMode,
  setPrivacyMode,
  dreamCount,
  isPlayingAudio
}) {
  return (
    <header className="sticky top-0 z-30 w-full glass-panel border-b border-violet-900/30">
      <div className="max-w-6xl mx-auto px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2">
        
        {/* Brand / Logo */}
        <div className="flex items-center gap-2.5 cursor-pointer shrink-0" onClick={() => setActiveTab('feed')}>
          <div className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-600 to-sky-400 p-0.5 shadow-md shadow-violet-900/40 shrink-0">
            <div className="w-full h-full bg-night-900 rounded-[10px] flex items-center justify-center">
              <Moon className="w-4 h-4 sm:w-5 sm:h-5 text-violet-300 fill-violet-400/20" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-lg sm:text-xl font-bold tracking-wide text-gradient-dream">SOMNIO</span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-widest px-1.5 py-0.2 rounded bg-violet-500/20 text-violet-300 border border-violet-500/30">
                Remastered
              </span>
            </div>
            <p className="hidden sm:block text-[11px] text-slate-400 font-normal">
              {dreamCount} {dreamCount === 1 ? 'sueño registrado' : 'sueños registrados'}
            </p>
          </div>
        </div>

        {/* Desktop Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-night-900/80 p-1 rounded-xl border border-violet-900/40">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === 'feed'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-700/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            Diario
          </button>
          <button
            onClick={() => setActiveTab('calendar')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'calendar'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-700/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Calendar className="w-4 h-4" />
            Calendario
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
              activeTab === 'analytics'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-700/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Analíticas
          </button>
        </nav>

        {/* Quick Actions (All icon buttons have fixed square size, shrink-0) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          
          {/* Flashback button */}
          <button
            onClick={onOpenFlashback}
            title="Un día como hoy"
            className="w-8 h-8 sm:w-auto sm:px-2.5 sm:py-1.5 rounded-xl text-slate-300 hover:text-white bg-violet-950/40 hover:bg-violet-900/50 border border-violet-800/30 transition-all flex items-center justify-center gap-1.5 text-xs font-medium shrink-0"
          >
            <History className="w-4 h-4 text-indigo-300 shrink-0" />
            <span className="hidden lg:inline">Un día como hoy</span>
          </button>

          {/* Ambient Sound Trigger */}
          <button
            onClick={onOpenAmbient}
            title="Sonidos ambientales para dormir"
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center shrink-0 transition-all ${
              isPlayingAudio
                ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-600/40'
                : 'text-slate-300 hover:text-white bg-night-850 hover:bg-night-800 border-violet-900/40'
            }`}
          >
            <Volume2 className="w-4 h-4 shrink-0" />
          </button>

          {/* Reality Check */}
          <button
            onClick={onOpenRealityCheck}
            title="Test de Realidad"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-slate-300 hover:text-white bg-night-850 hover:bg-night-800 border border-violet-900/40 flex items-center justify-center shrink-0 transition-all"
          >
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
          </button>

          {/* Privacy blur toggle */}
          <button
            onClick={() => setPrivacyMode(!privacyMode)}
            title={privacyMode ? 'Modo privacidad activo (click para desactivar)' : 'Activar modo privacidad'}
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-xl border flex items-center justify-center shrink-0 transition-all ${
              privacyMode
                ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                : 'text-slate-300 hover:text-white bg-night-850 hover:bg-night-800 border-violet-900/40'
            }`}
          >
            {privacyMode ? <EyeOff className="w-4 h-4 shrink-0" /> : <Eye className="w-4 h-4 shrink-0" />}
          </button>

          {/* Settings */}
          <button
            onClick={onOpenSettings}
            title="Configuración y Exportar"
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl text-slate-300 hover:text-white bg-night-850 hover:bg-night-800 border border-violet-900/40 flex items-center justify-center shrink-0 transition-all"
          >
            <Settings className="w-4 h-4 shrink-0" />
          </button>

          {/* Primary Quick Add Button - HIDDEN on mobile because bottom dock has the (+) FAB */}
          <button
            onClick={onOpenEditor}
            className="hidden md:flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-violet-900/50 hover:shadow-violet-800/60 transition-all active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nuevo Sueño</span>
          </button>
        </div>
      </div>
    </header>
  );
}
