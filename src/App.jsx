import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { FilterBar } from './components/FilterBar';
import { DreamCard } from './components/DreamCard';
import { CalendarView } from './components/CalendarView';
import { AnalyticsView } from './components/AnalyticsView';
import { DreamEditorModal } from './components/DreamEditorModal';
import { AmbientSoundModal } from './components/AmbientSoundModal';
import { RealityCheckModal } from './components/RealityCheckModal';
import { SettingsModal } from './components/SettingsModal';
import { OnThisDayModal } from './components/OnThisDayModal';
import { FloatingAudioWidget } from './components/FloatingAudioWidget';
import { UpdatePrompt } from './components/UpdatePrompt';
import { dbService } from './services/db';
import { dreamAudio } from './services/audio';
import { Moon, Sparkles, Plus, BookOpen, Ghost } from 'lucide-react';

export default function App() {
  const [dreams, setDreams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('feed'); // 'feed' | 'calendar' | 'analytics' | 'explore'
  
  // Filtros y búsqueda
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'lucid' | 'favorites' | 'pinned' | 'nightmare'
  const [selectedTag, setSelectedTag] = useState(null);
  const [selectedYear, setSelectedYear] = useState(null);
  const [sortBy, setSortBy] = useState('newest'); // 'newest' | 'oldest' | 'lucidity' | 'longest'
  
  // Modos y Audio
  const [privacyMode, setPrivacyMode] = useState(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  // Modales
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingDream, setEditingDream] = useState(null);
  const [initialDateForEditor, setInitialDateForEditor] = useState(null);
  const [isAmbientOpen, setIsAmbientOpen] = useState(false);
  const [isRealityCheckOpen, setIsRealityCheckOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isFlashbackOpen, setIsFlashbackOpen] = useState(false);

  // Sincronizar estado de audio
  useEffect(() => {
    const unsub = dreamAudio.subscribe((state) => {
      setIsPlayingAudio(state.isPlaying);
    });
    return unsub;
  }, []);

  // Cargar datos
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

  // Lista de todas las etiquetas únicas
  const availableTags = useMemo(() => {
    const set = new Set();
    dreams.forEach(d => {
      (d.tags || []).forEach(t => set.add(t));
    });
    return Array.from(set).sort();
  }, [dreams]);

  // Lista de todos los personajes únicos
  const availableCharacters = useMemo(() => {
    const set = new Set();
    dreams.forEach(d => {
      (d.characters || []).forEach(c => set.add(c));
    });
    return Array.from(set).sort();
  }, [dreams]);

  // Lista de todos los años disponibles
  const availableYears = useMemo(() => {
    const set = new Set();
    dreams.forEach(d => {
      const yr = new Date(d.timestamp * 1000).getFullYear();
      set.add(yr);
    });
    return Array.from(set).sort((a, b) => b - a);
  }, [dreams]);

  // Filtrado y Ordenación de Sueños
  const filteredDreams = useMemo(() => {
    let result = [...dreams];

    // Búsqueda por texto libre
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(d => 
        (d.title && d.title.toLowerCase().includes(q)) ||
        (d.text && d.text.toLowerCase().includes(q)) ||
        (d.tags && d.tags.some(t => t.toLowerCase().includes(q))) ||
        (d.characters && d.characters.some(c => c.toLowerCase().includes(q)))
      );
    }

    // Filtro por píldora rápida
    if (activeFilter === 'lucid') {
      result = result.filter(d => d.dreamType === 'lucid' || (d.lucidity && d.lucidity >= 4));
    } else if (activeFilter === 'favorites') {
      result = result.filter(d => d.favorite);
    } else if (activeFilter === 'pinned') {
      result = result.filter(d => d.pinned);
    } else if (activeFilter === 'nightmare') {
      result = result.filter(d => d.dreamType === 'nightmare');
    }

    // Filtro por etiqueta o personaje seleccionado
    if (selectedTag) {
      result = result.filter(d => 
        (d.tags && d.tags.includes(selectedTag)) ||
        (d.characters && d.characters.includes(selectedTag))
      );
    }

    // Filtro por año
    if (selectedYear) {
      result = result.filter(d => new Date(d.timestamp * 1000).getFullYear() === selectedYear);
    }

    // Ordenación
    result.sort((a, b) => {
      // Pinned siempre arriba si no se ordenó explícitamente por otra cosa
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

  // Manejadores CRUD
  const handleOpenNewEditor = (customDate = null) => {
    setEditingDream(null);
    setInitialDateForEditor(typeof customDate === 'string' ? customDate : null);
    setIsEditorOpen(true);
  };

  const handleEditDream = (dream) => {
    setEditingDream(dream);
    setInitialDateForEditor(null);
    setIsEditorOpen(true);
  };

  const handleSaveDream = async (dreamData) => {
    await dbService.saveDream(dreamData);
    await loadDreams();
  };

  const handleDeleteDream = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este sueño del diario?')) {
      await dbService.deleteDream(id);
      await loadDreams();
    }
  };

  const handleToggleFavorite = async (id) => {
    await dbService.toggleFavorite(id);
    await loadDreams();
  };

  const handleTogglePin = async (id) => {
    await dbService.togglePin(id);
    await loadDreams();
  };

  return (
    <div className="min-h-screen bg-night-950 flex flex-col selection:bg-violet-600 selection:text-white pb-20 md:pb-8">
      
      {/* Top App Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenEditor={() => handleOpenNewEditor()}
        onOpenAmbient={() => setIsAmbientOpen(true)}
        onOpenRealityCheck={() => setIsRealityCheckOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenFlashback={() => setIsFlashbackOpen(true)}
        privacyMode={privacyMode}
        setPrivacyMode={setPrivacyMode}
        dreamCount={dreams.length}
        isPlayingAudio={isPlayingAudio}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6">
        
        {loading ? (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-slate-400 gap-3">
            <div className="w-10 h-10 border-2 border-violet-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-sm font-medium">Cargando tu diario onírico...</p>
          </div>
        ) : (
          <>
            {/* Feed View */}
            {activeTab === 'feed' && (
              <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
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
                  availableTags={availableTags}
                  availableYears={availableYears}
                  totalResults={filteredDreams.length}
                />

                {filteredDreams.length === 0 ? (
                  <div className="glass-panel rounded-3xl p-8 sm:p-12 text-center text-slate-400 space-y-3">
                    <Moon className="w-10 h-10 sm:w-12 sm:h-12 text-violet-400/50 mx-auto" />
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-200">No se encontraron sueños</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Prueba ajustando los términos de búsqueda o los filtros.
                      </p>
                    </div>
                    <button
                      onClick={() => handleOpenNewEditor()}
                      className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md shadow-violet-900/40"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Registrar Nuevo Sueño</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3 sm:space-y-4">
                    {filteredDreams.map((dream) => (
                      <DreamCard
                        key={dream.id}
                        dream={dream}
                        privacyMode={privacyMode}
                        searchQuery={searchQuery}
                        onSelectTag={(t) => setSelectedTag(t)}
                        onEdit={handleEditDream}
                        onDelete={handleDeleteDream}
                        onToggleFavorite={handleToggleFavorite}
                        onTogglePin={handleTogglePin}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Calendar View */}
            {activeTab === 'calendar' && (
              <div className="animate-in fade-in duration-200">
                <CalendarView
                  dreams={dreams}
                  privacyMode={privacyMode}
                  onSelectTag={(t) => {
                    setSelectedTag(t);
                    setActiveTab('feed');
                  }}
                  onEdit={handleEditDream}
                  onDelete={handleDeleteDream}
                  onToggleFavorite={handleToggleFavorite}
                  onTogglePin={handleTogglePin}
                  onAddNewDreamWithDate={(dateStr) => handleOpenNewEditor(dateStr)}
                />
              </div>
            )}

            {/* Analytics View */}
            {activeTab === 'analytics' && (
              <div className="animate-in fade-in duration-200">
                <AnalyticsView
                  dreams={dreams}
                  onSelectTag={(t) => {
                    setSelectedTag(t);
                    setActiveTab('feed');
                  }}
                />
              </div>
            )}

            {/* Lucid Exploration View (Mobile quick tab) */}
            {activeTab === 'explore' && (
              <div className="space-y-4 sm:space-y-5 animate-in fade-in duration-200">
                <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-cyan-600/20 text-cyan-300 border border-cyan-500/40 flex items-center justify-center shrink-0">
                      <Sparkles className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-slate-100">Portal de Sueños Lúcidos</h2>
                      <p className="text-xs text-slate-400">Herramientas y pruebas para expandir tu consciencia nocturna</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={() => setIsRealityCheckOpen(true)}
                      className="p-4 rounded-2xl bg-night-900/80 hover:bg-night-800 border border-teal-500/30 text-left transition-all"
                    >
                      <h4 className="font-bold text-sm text-teal-300 mb-1">Pruebas de Realidad</h4>
                      <p className="text-xs text-slate-400">Ejecuta el test de manos, texto y gravedad.</p>
                    </button>

                    <button
                      onClick={() => setIsAmbientOpen(true)}
                      className="p-4 rounded-2xl bg-night-900/80 hover:bg-night-800 border border-violet-500/30 text-left transition-all"
                    >
                      <h4 className="font-bold text-sm text-violet-300 mb-1">Ondas Binaurales Theta</h4>
                      <p className="text-xs text-slate-400">Activa el generador de sonido para inducir el estado de vigilia-sueño.</p>
                    </button>
                  </div>
                </div>

                <div className="glass-panel rounded-3xl p-5 sm:p-6">
                  <h3 className="text-sm font-bold text-slate-200 mb-3">Tus Sueños Lúcidos Destacados</h3>
                  <div className="space-y-3">
                    {dreams
                      .filter(d => d.dreamType === 'lucid' || (d.lucidity && d.lucidity >= 4))
                      .slice(0, 5)
                      .map(dream => (
                        <DreamCard
                          key={dream.id}
                          dream={dream}
                          privacyMode={privacyMode}
                          onSelectTag={(t) => {
                            setSelectedTag(t);
                            setActiveTab('feed');
                          }}
                          onEdit={handleEditDream}
                          onDelete={handleDeleteDream}
                          onToggleFavorite={handleToggleFavorite}
                          onTogglePin={handleTogglePin}
                        />
                      ))}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

      </main>

      {/* Floating Audio Countdown Widget */}
      <FloatingAudioWidget
        isPlaying={isPlayingAudio}
        onOpenModal={() => setIsAmbientOpen(true)}
      />

      {/* Floating Bottom Nav (Mobile) */}
      <BottomNav
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenEditor={() => handleOpenNewEditor()}
      />

      {/* Modales */}
      <DreamEditorModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        onSave={handleSaveDream}
        initialDream={editingDream}
        initialDate={initialDateForEditor}
        availableTags={availableTags}
        availableCharacters={availableCharacters}
      />

      <AmbientSoundModal
        isOpen={isAmbientOpen}
        onClose={() => setIsAmbientOpen(false)}
        isPlaying={isPlayingAudio}
        setIsPlaying={setIsPlayingAudio}
      />

      <RealityCheckModal
        isOpen={isRealityCheckOpen}
        onClose={() => setIsRealityCheckOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        dreamCount={dreams.length}
        onDataChanged={loadDreams}
      />

      <OnThisDayModal
        isOpen={isFlashbackOpen}
        onClose={() => setIsFlashbackOpen(false)}
        dreams={dreams}
        privacyMode={privacyMode}
        onSelectTag={(t) => {
          setSelectedTag(t);
          setActiveTab('feed');
        }}
        onEdit={handleEditDream}
        onDelete={handleDeleteDream}
        onToggleFavorite={handleToggleFavorite}
        onTogglePin={handleTogglePin}
      />

      {/* Notificación de actualización PWA */}
      <UpdatePrompt />

    </div>
  );
}
