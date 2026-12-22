import React from 'react';
import { History, Eye, EyeOff, Settings, Plus } from 'lucide-react';

export function Header({
  setActiveTab,
  onOpenEditor,
  onOpenSettings,
  onOpenFlashback,
  privacyMode,
  setPrivacyMode
}) {
  return (
    <header className="sticky top-0 z-30 w-full bg-canvas border-b border-line">
      <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('feed')}
          className="text-title font-bold tracking-tight text-ink whitespace-nowrap text-left"
        >
          Somnio
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenFlashback}
            aria-label="Un día como hoy"
            title="Un día como hoy"
            className="w-9 h-9 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink flex items-center justify-center shrink-0 transition-colors"
          >
            <History className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setPrivacyMode(!privacyMode)}
            aria-label={privacyMode ? 'Desactivar modo privacidad' : 'Activar modo privacidad'}
            title={privacyMode ? 'Desactivar modo privacidad' : 'Activar modo privacidad'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
              privacyMode
                ? 'bg-warn-bg border-warn-line text-warn-ink'
                : 'bg-surface border-line text-ink-muted hover:text-ink'
            }`}
          >
            {privacyMode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Configuración"
            title="Configuración"
            className="w-9 h-9 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink flex items-center justify-center shrink-0 transition-colors"
          >
            <Settings className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenEditor}
            className="h-9 px-3 rounded-lg bg-accent hover:bg-accent-hover text-white text-meta font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4 shrink-0" />
            <span>Nuevo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
