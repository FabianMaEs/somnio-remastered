import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { FilterBar } from './components/FilterBar';
import { DreamCard } from './components/DreamCard';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import {
  DreamEditorPage,
  loadDreamDraft,
  clearDreamDraft
} from './components/DreamEditorPage';
import { SettingsPage } from './components/SettingsPage';
import { OnThisDayPage } from './components/OnThisDayPage';
import { UpdatePrompt } from './components/UpdatePrompt';
import { dbService, cleanTagName } from './services/db';
import { Plus } from 'lucide-react';

const PAGE_SIZE = 20;

export default function App() {
  const [dreams, setDreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'calendar' | 'analytics'
  const [activePage, setActivePage] = useState('main'); // 'main' | 'editor' | 'settings' | 'flashback'

  // Filtros y vista del diario
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'lucid' | 'favorites' | 'pinned' | 'nightmare'
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [sortBy, setSortBy] = useState('newest');
  const [compactMode, setCompactMode] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Privacidad
  const [privacyMode, setPrivacyMode] = useState(false);

  // Editor state & draft indicator
  const [editingDream, setEditingDream] = useState(null);
  const [initialDateForEditor, setInitialDateForEditor] = useState(null);
  const [hasDraft, setHasDraft] = useState(() => Boolean(loadDreamDraft()));
  const [toastMessage, setToastMessage] = useState('');
  const [dreamToDelete, setDreamToDelete] = useState(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  const loadDreams = useCallback(async () => {
    try {
      await dbService.init();
      const all = await dbService.getAllDreams();
      setDreams(all);
    } catch (err) {
      console.error('Error al cargar sueños:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDreams();
  }, [loadDreams]);

  // Resetear paginación al cambiar filtros u orden
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [searchQuery, activeFilter, selectedTag, selectedYear, sortBy]);

  const availableTags = useMemo(() => {
    const set = new Set();
    dreams.forEach((d) => {
      (d.tags || []).forEach((t) => {
        const clean = cleanTagName(t);
        if (clean) set.add(clean);
      });
    });
    return Array.from(set).sort();
  }, [dreams]);

  const availableCharacters = useMemo(() => {
    const set = new Set();
    dreams.forEach((d) => {
      (d.characters || []).forEach((c) => set.add(c));
    });
    return Array.from(set).sort();
  }, [dreams]);

  const availableYears = useMemo(() => {
    const set = new Set();
    dreams.forEach((d) => {
      set.add(new Date(d.timestamp * 1000).getFullYear());
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [dreams]);

  const filteredDreams = useMemo(() => {
    let result = [...dreams];

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (d) =>
          (d.title && d.title.toLowerCase().includes(q)) ||
          (d.text && d.text.toLowerCase().includes(q)) ||
          (d.tags && d.tags.some((t) => cleanTagName(t).toLowerCase().includes(q))) ||
          (d.characters && d.characters.some((c) => c.toLowerCase().includes(q)))
      );
    }

    if (activeFilter === 'lucid') {
      result = result.filter((d) => d.dreamType === 'lucid' || (d.lucidity && d.lucidity >= 4));
    } else if (activeFilter === 'favorites') {
      result = result.filter((d) => d.favorite);
    } else if (activeFilter === 'pinned') {
      result = result.filter((d) => d.pinned);
    } else if (activeFilter === 'nightmare') {
      result = result.filter((d) => d.dreamType === 'nightmare');
    }

    if (selectedTag) {
      const normalized = cleanTagName(selectedTag).toLowerCase();
      result = result.filter(
        (d) =>
          (d.tags && d.tags.some((t) => cleanTagName(t).toLowerCase() === normalized)) ||
          (d.characters && d.characters.some((c) => c.toLowerCase() === normalized))
      );
    }

    if (selectedYear) {
      result = result.filter((d) => new Date(d.timestamp * 1000).getFullYear() === selectedYear);
    }

    result.sort((a, b) => {
      if (a.pinned !== b.pinned && sortBy === 'newest') {
        return a.pinned ? -1 : 1;
      }
      if (sortBy === 'newest') return b.timestamp - a.timestamp;
      if (sortBy === 'oldest') return a.timestamp - b.timestamp;
      if (sortBy === 'lucidity') return (b.lucidity || 1) - (a.lucidity || 1);
      if (sortBy === 'longest') return (b.text?.length || 0) - (a.text?.length || 0);
      return 0;
    });

    return result;
  }, [dreams, searchQuery, activeFilter, selectedTag, selectedYear, sortBy]);

  const visibleDreams = useMemo(
    () => filteredDreams.slice(0, visibleCount),
    [filteredDreams, visibleCount]
  );

  const remainingCount = Math.max(filteredDreams.length - visibleCount, 0);

  // Handlers
  const handleOpenNewEditor = useCallback((customDate = null) => {
    setEditingDream(null);
    setInitialDateForEditor(typeof customDate === 'string' ? customDate : null);
    setActivePage('editor');
  }, []);

  const handleEditDream = useCallback((dream) => {
    setEditingDream(dream);
    setInitialDateForEditor(null);
    setActivePage('editor');
  }, []);

  const handleBackFromEditor = useCallback(
    ({ savedAsDraft = false } = {}) => {
      setActivePage('main');
      setEditingDream(null);
      setInitialDateForEditor(null);
      setHasDraft(Boolean(loadDreamDraft()));
      if (savedAsDraft) {
        showToast('Borrador guardado');
      }
    },
    [showToast]
  );

  const handleSaveDream = useCallback(
    async (dreamData) => {
      await dbService.saveDream(dreamData);
      await loadDreams();
      setHasDraft(Boolean(loadDreamDraft()));
      showToast(dreamData.id ? 'Cambios guardados' : 'Sueño guardado');
    },
    [loadDreams, showToast]
  );

  const handleRequestDeleteDream = useCallback((id) => {
    setDreamToDelete(id);
  }, []);

  const handleConfirmDeleteDream = useCallback(async () => {
    if (!dreamToDelete) return;
    await dbService.deleteDream(dreamToDelete);
    setDreamToDelete(null);
    await loadDreams();
    showToast('Sueño eliminado');
  }, [dreamToDelete, loadDreams, showToast]);

  const handleToggleFavorite = useCallback(
    async (id) => {
      await dbService.toggleFavorite(id);
      await loadDreams();
    },
    [loadDreams]
  );

  const handleTogglePin = useCallback(
    async (id) => {
      await dbService.togglePin(id);
      await loadDreams();
    },
    [loadDreams]
  );

  const handleSelectTagFromAnyView = useCallback((tag) => {
    setSelectedTag(cleanTagName(tag));
    setActiveTab('feed');
  }, []);

  // Full-screen dedicated pages
  if (activePage === 'editor') {
    return (
      <DreamEditorPage
        onBack={handleBackFromEditor}
        onSave={handleSaveDream}
        initialDream={editingDream}
        initialDate={initialDateForEditor}
        availableTags={availableTags}
        availableCharacters={availableCharacters}
      />
    );
  }

  if (activePage === 'settings') {
    return (
      <SettingsPage
        onBack={() => setActivePage('main')}
        dreamCount={dreams.length}
        onDataChanged={loadDreams}
      />
    );
  }

  if (activePage === 'flashback') {
    return (
      <OnThisDayPage
        onBack={() => setActivePage('main')}
        dreams={dreams}
        privacyMode={privacyMode}
        onSelectTag={handleSelectTagFromAnyView}
        onEdit={handleEditDream}
        onDelete={handleRequestDeleteDream}
        onToggleFavorite={handleToggleFavorite}
        onTogglePin={handleTogglePin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col pb-20">
      <Header
        setActiveTab={setActiveTab}
        onOpenEditor={() => handleOpenNewEditor()}
        onOpenSettings={() => setActivePage('settings')}
        onOpenFlashback={() => setActivePage('flashback')}
        privacyMode={privacyMode}
        setPrivacyMode={setPrivacyMode}
      />

      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 py-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-ink-muted gap-3">
            <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-meta">Cargando sueños...</p>
          </div>
        ) : (
          <>
            {/* Feed View */}
            {activeTab === 'feed' && (
              <div className="space-y-3">
                {/* Draft Banner */}
                {hasDraft && (
                  <div className="bg-surface border border-accent rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2">
                    <span className="text-meta text-ink whitespace-nowrap">Borrador sin guardar</span>
                    <div className="flex items-center gap-3 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenNewEditor()}
                        className="text-meta font-semibold text-accent whitespace-nowrap"
                      >
                        Continuar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          clearDreamDraft();
                          setHasDraft(false);
                        }}
                        className="text-meta text-ink-muted whitespace-nowrap"
                      >
                        Descartar
                      </button>
                    </div>
                  </div>
                )}

                <FilterBar
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                  activeFilter={activeFilter}
                  setActiveFilter={setActiveFilter}
                  selectedTag={selectedTag}
                  setSelectedTag={setSelectedTag}
                  selectedYear={selectedYear}
                  setSelectedYear={setSelectedYear}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                  availableYears={availableYears}
                  totalResults={filteredDreams.length}
                  compactMode={compactMode}
                  setCompactMode={setCompactMode}
                />

                {filteredDreams.length === 0 ? (
                  <div className="bg-surface border border-line rounded-xl p-8 text-center space-y-3">
                    <div className="space-y-1">
                      <h2 className="text-body font-semibold text-ink">No hay sueños</h2>
                      <p className="text-meta text-ink-muted">
                        Ajusta los filtros o registra tu primer sueño.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenNewEditor()}
                      className="h-10 px-4 rounded-xl bg-accent hover:bg-accent-hover text-white text-meta font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Nuevo sueño</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {visibleDreams.map((dream) => (
                      <DreamCard
                        key={dream.id}
                        dream={dream}
                        privacyMode={privacyMode}
                        searchQuery={searchQuery}
                        compactMode={compactMode}
                        onSelectTag={(t) => setSelectedTag(cleanTagName(t))}
                        onEdit={handleEditDream}
                        onDelete={handleRequestDeleteDream}
                        onToggleFavorite={handleToggleFavorite}
                        onTogglePin={handleTogglePin}
                      />
                    ))}

                    {remainingCount > 0 && (
                      <div className="pt-2 space-y-1.5 text-center">
                        <button
                          type="button"
                          onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                          className="w-full h-11 rounded-xl bg-surface border border-line hover:border-line-strong text-meta font-semibold text-ink transition-colors"
                        >
                          Cargar {Math.min(PAGE_SIZE, remainingCount)} más ({remainingCount} restantes)
                        </button>
                        <p className="text-meta font-mono text-ink-subtle">
                          Mostrando {visibleDreams.length} de {filteredDreams.length}
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Calendar View */}
            {activeTab === 'calendar' && (
              <CalendarView
                dreams={dreams}
                privacyMode={privacyMode}
                onSelectTag={handleSelectTagFromAnyView}
                onEdit={handleEditDream}
                onDelete={handleRequestDeleteDream}
                onToggleFavorite={handleToggleFavorite}
                onTogglePin={handleTogglePin}
                onAddNewDreamWithDate={(dateStr) => handleOpenNewEditor(dateStr)}
              />
            )}

            {/* Analytics View */}
            {activeTab === 'analytics' && (
              <AnalyticsView
                dreams={dreams}
                onSelectTag={handleSelectTagFromAnyView}
              />
            )}
          </>
        )}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Delete Confirmation Dialog */}
      {dreamToDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-[440px] bg-surface border border-line-strong rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-body font-semibold text-ink">¿Eliminar sueño?</h2>
              <p className="text-meta text-ink-muted">
                Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDreamToDelete(null)}
                className="h-11 rounded-xl bg-elevated border border-line text-meta font-semibold text-ink"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteDream}
                className="h-11 rounded-xl bg-danger-bg border border-danger-line text-meta font-semibold text-danger-ink"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2 rounded-xl bg-elevated border border-line-strong text-meta font-medium text-ink whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      <UpdatePrompt />
    </div>
  );
}
