import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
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
const TABS = ['feed', 'calendar', 'analytics'];

export default function App() {
  const [dreams, setDreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed');
  const [pageStack, setPageStack] = useState(['main']);

  // Filtros y vista del diario
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [sortBy, setSortBy] = useState('newest');
  const [compactMode, setCompactMode] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Privacidad
  const [privacyMode, setPrivacyMode] = useState(false);

  // Editor, borrador y confirmación de borrado
  const [editingDream, setEditingDream] = useState(null);
  const [initialDateForEditor, setInitialDateForEditor] = useState(null);
  const [hasDraft, setHasDraft] = useState(() => Boolean(loadDreamDraft()));
  const [toastMessage, setToastMessage] = useState('');
  const [dreamToDelete, setDreamToDelete] = useState(null);

  // Swipe horizontal estilo WhatsApp
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const touchRef = useRef({
    active: false,
    startX: 0,
    startY: 0,
    startTime: 0,
    direction: null, // 'horizontal' | 'vertical' | null
    dx: 0
  });

  // Refs para sincronizar History API (botón atrás del sistema) y scroll infinito
  const pageStackRef = useRef(pageStack);
  const dreamToDeleteRef = useRef(dreamToDelete);
  const editorBackHandlerRef = useRef(null);
  const pendingPopRef = useRef(null);
  const loadMoreRef = useRef(null);

  useEffect(() => {
    pageStackRef.current = pageStack;
  }, [pageStack]);

  useEffect(() => {
    dreamToDeleteRef.current = dreamToDelete;
  }, [dreamToDelete]);

  const activePage = pageStack[pageStack.length - 1] || 'main';
  const activeTabIndex = TABS.indexOf(activeTab);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? '' : prev));
    }, 2600);
  }, []);

  // Inicializar estado base de History API y escuchar botón atrás del sistema (popstate)
  useEffect(() => {
    if (!window.history.state || typeof window.history.state.somnioDepth !== 'number') {
      window.history.replaceState({ somnioDepth: 0, page: 'main' }, '');
    }

    const handlePopState = () => {
      const pending = pendingPopRef.current;
      pendingPopRef.current = null;

      // 1. Si el modal de confirmar eliminación está abierto, cerrarlo primero
      if (dreamToDeleteRef.current) {
        setDreamToDelete(null);
        return;
      }

      const currentStack = pageStackRef.current;
      if (currentStack.length <= 1) {
        return;
      }

      const topPage = currentStack[currentStack.length - 1];

      // 2. Si estamos en el editor y no fue un cierre forzado (ej. Guardar / Descartar),
      // ejecutar el guardián (auto-borrador en nuevo sueño o confirmar descarte en edición)
      if (topPage === 'editor' && !pending?.force && editorBackHandlerRef.current) {
        const result = editorBackHandlerRef.current();
        if (result?.action === 'block') {
          // Mantener el editor en el historial mientras el diálogo de descarte está abierto
          window.history.pushState(
            { somnioDepth: currentStack.length - 1, page: 'editor' },
            ''
          );
          return;
        }

        const nextStack = currentStack.slice(0, -1);
        setPageStack(nextStack);
        setEditingDream(null);
        setInitialDateForEditor(null);
        setHasDraft(Boolean(loadDreamDraft()));
        if (result?.savedAsDraft) {
          showToast('Borrador guardado');
        }
        return;
      }

      // 3. Regresar normalmente a la página anterior de la pila
      const nextStack = currentStack.slice(0, -1);
      setPageStack(nextStack);

      if (topPage === 'editor') {
        setEditingDream(null);
        setInitialDateForEditor(null);
        setHasDraft(Boolean(loadDreamDraft()));
        if (pending?.savedAsDraft) {
          showToast('Borrador guardado');
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [showToast]);

  const pushPage = useCallback((page) => {
    setPageStack((prev) => {
      const next = [...prev, page];
      window.history.pushState({ somnioDepth: next.length - 1, page }, '');
      return next;
    });
  }, []);

  const popPage = useCallback(({ savedAsDraft = false, force = true } = {}) => {
    const currentStack = pageStackRef.current;
    if (currentStack.length <= 1) return;

    if (window.history.state && window.history.state.somnioDepth > 0) {
      pendingPopRef.current = { savedAsDraft, force };
      window.history.back();
    } else {
      const topPage = currentStack[currentStack.length - 1];
      setPageStack(currentStack.slice(0, -1));
      if (topPage === 'editor') {
        setEditingDream(null);
        setInitialDateForEditor(null);
        setHasDraft(Boolean(loadDreamDraft()));
        if (savedAsDraft) {
          showToast('Borrador guardado');
        }
      }
    }
  }, [showToast]);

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

  // Carga automática de 20 en 20 al llegar al final (IntersectionObserver)
  useEffect(() => {
    if (activePage !== 'main' || activeTab !== 'feed' || remainingCount <= 0) {
      return;
    }

    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => prev + PAGE_SIZE);
        }
      },
      { rootMargin: '320px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [activePage, activeTab, remainingCount, visibleCount]);

  // Cambio de pestaña (scroll al inicio)
  const handleSelectTab = useCallback((nextTab) => {
    setActiveTab(nextTab);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Gestos táctiles horizontales (estilo WhatsApp)
  const handleTouchStart = (e) => {
    if (e.touches.length !== 1) return;
    const tag = e.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

    const touch = e.touches[0];
    // Respetar el borde del sistema Android para gesto de retroceso nativo
    if (touch.clientX < 18 || touch.clientX > window.innerWidth - 18) return;

    touchRef.current = {
      active: true,
      startX: touch.clientX,
      startY: touch.clientY,
      startTime: Date.now(),
      direction: null,
      dx: 0
    };
  };

  const handleTouchMove = (e) => {
    const state = touchRef.current;
    if (!state.active || e.touches.length !== 1) return;

    const touch = e.touches[0];
    const dx = touch.clientX - state.startX;
    const dy = touch.clientY - state.startY;

    if (!state.direction) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      if (Math.abs(dx) > Math.abs(dy) * 1.25) {
        state.direction = 'horizontal';
        setIsDragging(true);
      } else {
        state.direction = 'vertical';
        state.active = false;
        return;
      }
    }

    if (state.direction === 'horizontal') {
      const atStart = activeTabIndex === 0 && dx > 0;
      const atEnd = activeTabIndex === TABS.length - 1 && dx < 0;
      const adjustedDx = atStart || atEnd ? dx * 0.2 : dx;
      state.dx = dx;
      setDragOffset(adjustedDx);
    }
  };

  const handleTouchEnd = () => {
    const state = touchRef.current;
    if (!state.active) return;

    if (state.direction === 'horizontal') {
      const elapsed = Math.max(Date.now() - state.startTime, 1);
      const velocity = Math.abs(state.dx) / elapsed;
      const shouldSwitch = Math.abs(state.dx) > 65 || (Math.abs(state.dx) > 30 && velocity > 0.35);

      if (shouldSwitch) {
        if (state.dx < 0 && activeTabIndex < TABS.length - 1) {
          handleSelectTab(TABS[activeTabIndex + 1]);
        } else if (state.dx > 0 && activeTabIndex > 0) {
          handleSelectTab(TABS[activeTabIndex - 1]);
        }
      }
    }

    touchRef.current.active = false;
    touchRef.current.direction = null;
    touchRef.current.dx = 0;
    setIsDragging(false);
    setDragOffset(0);
  };

  // Handlers de navegación y CRUD
  const handleOpenNewEditor = useCallback(
    (customDate = null) => {
      setEditingDream(null);
      setInitialDateForEditor(typeof customDate === 'string' ? customDate : null);
      pushPage('editor');
    },
    [pushPage]
  );

  const handleEditDream = useCallback(
    (dream) => {
      setEditingDream(dream);
      setInitialDateForEditor(null);
      pushPage('editor');
    },
    [pushPage]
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
    window.history.pushState(
      { somnioDepth: pageStackRef.current.length, modal: 'delete' },
      ''
    );
  }, []);

  const handleCancelDeleteDream = useCallback(() => {
    if (window.history.state?.modal === 'delete') {
      window.history.back();
    } else {
      setDreamToDelete(null);
    }
  }, []);

  const handleConfirmDeleteDream = useCallback(async () => {
    if (!dreamToDelete) return;
    const idToDelete = dreamToDelete;
    if (window.history.state?.modal === 'delete') {
      window.history.back();
    } else {
      setDreamToDelete(null);
    }
    await dbService.deleteDream(idToDelete);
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

  const handleSelectTagFromAnyView = useCallback(
    (tag) => {
      setSelectedTag(cleanTagName(tag));
      handleSelectTab('feed');
    },
    [handleSelectTab]
  );

  // Render de páginas dedicadas (con soporte para botón Atrás del sistema)
  if (activePage === 'editor') {
    return (
      <DreamEditorPage
        onRequestBack={() => popPage({ force: false })}
        onForceBack={({ savedAsDraft = false } = {}) => popPage({ savedAsDraft, force: true })}
        onSave={handleSaveDream}
        backHandlerRef={editorBackHandlerRef}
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
        onBack={() => popPage({ force: true })}
        dreamCount={dreams.length}
        onDataChanged={loadDreams}
      />
    );
  }

  if (activePage === 'flashback') {
    return (
      <>
        <OnThisDayPage
          onBack={() => popPage({ force: true })}
          dreams={dreams}
          privacyMode={privacyMode}
          onSelectTag={handleSelectTagFromAnyView}
          onEdit={handleEditDream}
          onDelete={handleRequestDeleteDream}
          onToggleFavorite={handleToggleFavorite}
          onTogglePin={handleTogglePin}
        />

        {dreamToDelete && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
          >
            <div className="w-full max-w-[440px] bg-surface border border-line-strong rounded-2xl p-5 space-y-4">
              <div className="space-y-1">
                <h2 className="text-body font-semibold text-ink">¿Eliminar sueño?</h2>
                <p className="text-meta text-ink-muted">Esta acción no se puede deshacer.</p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCancelDeleteDream}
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
      </>
    );
  }

  return (
    <div className="min-h-screen bg-canvas flex flex-col pb-20">
      <Header
        setActiveTab={handleSelectTab}
        onOpenEditor={() => handleOpenNewEditor()}
        onOpenSettings={() => pushPage('settings')}
        onOpenFlashback={() => pushPage('flashback')}
        privacyMode={privacyMode}
        setPrivacyMode={setPrivacyMode}
      />

      <main
        className="flex-1 w-full max-w-[480px] mx-auto overflow-x-hidden touch-pan-y"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
      >
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-ink-muted gap-3 px-4">
            <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin" />
            <p className="text-meta">Cargando sueños...</p>
          </div>
        ) : (
          <div
            className={`flex w-full items-start ${
              isDragging ? '' : 'transition-transform duration-200 ease-out'
            }`}
            style={{
              transform: `translate3d(calc(-${activeTabIndex * 100}% + ${dragOffset}px), 0, 0)`
            }}
          >
            {/* Slide 0: Diario (Feed) */}
            <div
              className={`w-full shrink-0 px-4 py-4 ${
                activeTab !== 'feed' ? 'max-h-[calc(100vh-8rem)] overflow-hidden' : ''
              }`}
              aria-hidden={activeTab !== 'feed'}
            >
              <div className="space-y-3">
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

                    {/* Sentinel para carga automática de 20 en 20 */}
                    {remainingCount > 0 && (
                      <div ref={loadMoreRef} className="py-4 text-center">
                        <span className="text-meta font-mono text-ink-subtle">
                          Cargando más sueños...
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Slide 1: Calendario */}
            <div
              className={`w-full shrink-0 px-4 py-4 ${
                activeTab !== 'calendar' ? 'max-h-[calc(100vh-8rem)] overflow-hidden' : ''
              }`}
              aria-hidden={activeTab !== 'calendar'}
            >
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
            </div>

            {/* Slide 2: Analíticas */}
            <div
              className={`w-full shrink-0 px-4 py-4 ${
                activeTab !== 'analytics' ? 'max-h-[calc(100vh-8rem)] overflow-hidden' : ''
              }`}
              aria-hidden={activeTab !== 'analytics'}
            >
              <AnalyticsView
                dreams={dreams}
                onSelectTag={handleSelectTagFromAnyView}
              />
            </div>
          </div>
        )}
      </main>

      <BottomNav activeTab={activeTab} setActiveTab={handleSelectTab} />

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
                onClick={handleCancelDeleteDream}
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
