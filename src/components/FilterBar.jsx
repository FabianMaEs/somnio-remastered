import React, { useState } from 'react';
import { Search, SlidersHorizontal, X, ChevronsDownUp, ChevronsUpDown } from 'lucide-react';

const QUICK_FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'lucid', label: 'Lúcidos' },
  { id: 'favorites', label: 'Favoritos' },
  { id: 'pinned', label: 'Fijados' },
  { id: 'nightmare', label: 'Pesadillas' }
];

export function FilterBar({
  searchQuery,
  setSearchQuery,
  activeFilter,
  setActiveFilter,
  selectedTag,
  setSelectedTag,
  selectedYear,
  setSelectedYear,
  sortBy,
  setSortBy,
  availableYears,
  totalResults,
  compactMode,
  setCompactMode
}) {
  const [isOpen, setIsOpen] = useState(false);

  const activeFilterCount =
    (searchQuery.trim() ? 1 : 0) +
    (activeFilter !== 'all' ? 1 : 0) +
    (selectedTag ? 1 : 0) +
    (selectedYear ? 1 : 0) +
    (sortBy !== 'newest' ? 1 : 0);

  const clearAllFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
    setSelectedTag(null);
    setSelectedYear(null);
    setSortBy('newest');
  };

  const activeFilterLabel = QUICK_FILTERS.find((f) => f.id === activeFilter)?.label;

  return (
    <div className="space-y-2.5">
      {/* Compact Feed Toolbar */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-meta font-mono text-ink-muted whitespace-nowrap">
          {totalResults} {totalResults === 1 ? 'sueño' : 'sueños'}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCompactMode(!compactMode)}
            aria-pressed={compactMode}
            className={`h-9 px-2.5 rounded-lg border text-meta font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              compactMode
                ? 'bg-accent-soft border-accent text-ink'
                : 'bg-surface border-line text-ink-muted hover:text-ink'
            }`}
          >
            {compactMode ? (
              <ChevronsUpDown className="w-4 h-4 shrink-0" />
            ) : (
              <ChevronsDownUp className="w-4 h-4 shrink-0" />
            )}
            <span>{compactMode ? 'Ver resumen' : 'Colapsar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-expanded={isOpen}
            className={`h-9 px-2.5 rounded-lg border text-meta font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
              isOpen || activeFilterCount > 0
                ? 'bg-accent-soft border-accent text-ink'
                : 'bg-surface border-line text-ink-muted hover:text-ink'
            }`}
          >
            <SlidersHorizontal className="w-4 h-4 shrink-0" />
            <span>Filtrar</span>
            {activeFilterCount > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-accent text-white text-meta font-mono inline-flex items-center justify-center leading-none">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Active filter summary pills when panel is collapsed */}
      {!isOpen && activeFilterCount > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {searchQuery.trim() && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-meta text-ink whitespace-nowrap"
            >
              <span>"{searchQuery.trim()}"</span>
              <X className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          )}
          {activeFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setActiveFilter('all')}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-meta text-ink whitespace-nowrap"
            >
              <span>{activeFilterLabel}</span>
              <X className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          )}
          {selectedTag && (
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-accent-soft border border-accent text-meta text-ink whitespace-nowrap"
            >
              <span>{selectedTag}</span>
              <X className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          )}
          {selectedYear && (
            <button
              type="button"
              onClick={() => setSelectedYear(null)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-surface border border-line text-meta font-mono text-ink whitespace-nowrap"
            >
              <span>{selectedYear}</span>
              <X className="w-3.5 h-3.5 text-ink-muted" />
            </button>
          )}
        </div>
      )}

      {/* Collapsible Search & Filter Panel */}
      {isOpen && (
        <div className="bg-surface border border-line rounded-xl p-3.5 space-y-3">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar texto, título, personas..."
              className="w-full h-11 bg-elevated border border-line focus:border-accent rounded-lg pl-9 pr-9 text-body text-ink placeholder:text-ink-subtle outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="w-8 h-8 flex items-center justify-center text-ink-muted hover:text-ink absolute right-1.5 top-1/2 -translate-y-1/2"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick Filters */}
          <div className="flex items-center gap-1.5 flex-wrap">
            {QUICK_FILTERS.map((item) => {
              const active = activeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveFilter(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-meta font-medium border whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-accent border-accent text-white'
                      : 'bg-elevated border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          {/* Year & Sort Selectors */}
          <div className="grid grid-cols-2 gap-2.5">
            <select
              aria-label="Filtrar por año"
              value={selectedYear || ''}
              onChange={(e) => setSelectedYear(e.target.value ? Number(e.target.value) : null)}
              className="h-10 bg-elevated border border-line focus:border-accent rounded-lg px-2.5 text-meta text-ink outline-none"
            >
              <option value="">Todos los años</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            <select
              aria-label="Ordenar sueños"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="h-10 bg-elevated border border-line focus:border-accent rounded-lg px-2.5 text-meta text-ink outline-none"
            >
              <option value="newest">Más recientes</option>
              <option value="oldest">Más antiguos</option>
              <option value="lucidity">Mayor lucidez</option>
              <option value="longest">Más extensos</option>
            </select>
          </div>

          {/* Active Tag & Clear row */}
          {(selectedTag || activeFilterCount > 0) && (
            <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
              {selectedTag ? (
                <button
                  type="button"
                  onClick={() => setSelectedTag(null)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-accent-soft border border-accent text-meta text-ink whitespace-nowrap"
                >
                  <span>Tema: {selectedTag}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              ) : (
                <span className="text-meta text-ink-subtle">Filtros activos</span>
              )}

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-meta font-medium text-accent whitespace-nowrap"
                >
                  Limpiar todo
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
