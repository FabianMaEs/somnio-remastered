import React from 'react';
import { Search, X, Filter, Sparkles, Heart, Pin, AlertTriangle, ArrowDownUp, Tag } from 'lucide-react';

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
  availableTags,
  availableYears,
  totalResults
}) {
  return (
    <div className="space-y-3">
      {/* Search and Sort Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        
        {/* Search Input */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por texto, título, personas o lugares..."
            className="w-full bg-night-900/90 border border-violet-900/40 focus:border-violet-500 rounded-2xl pl-10 pr-9 py-2.5 text-slate-100 text-xs sm:text-sm placeholder:text-slate-500 outline-none transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Year Filter & Sort Selectors */}
        <div className="flex items-center gap-2">
          {/* Year select */}
          <select
            value={selectedYear || ''}
            onChange={(e) => setSelectedYear(e.target.value ? Number(e.target.value) : null)}
            className="bg-night-900/90 border border-violet-900/40 text-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:border-violet-500"
          >
            <option value="">Todos los Años</option>
            {availableYears.map((yr) => (
              <option key={yr} value={yr}>
                {yr}
              </option>
            ))}
          </select>

          {/* Sort selector */}
          <div className="relative">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-night-900/90 border border-violet-900/40 text-slate-300 rounded-xl px-3 py-2 text-xs outline-none focus:border-violet-500"
            >
              <option value="newest">Más recientes</option>
              <option value="oldest">Más antiguos</option>
              <option value="lucidity">Mayor lucidez</option>
              <option value="longest">Más extensos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Quick Filter Badges & Tag Pill */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1 text-xs">
        <div className="flex items-center gap-1.5 flex-nowrap">
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeFilter === 'all'
                ? 'bg-violet-600 text-white shadow-md shadow-violet-700/30'
                : 'bg-night-900/70 text-slate-400 hover:text-slate-200 border border-slate-800'
            }`}
          >
            Todos
          </button>

          <button
            onClick={() => setActiveFilter('lucid')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeFilter === 'lucid'
                ? 'bg-cyan-600 text-white shadow-md shadow-cyan-700/30'
                : 'bg-night-900/70 text-cyan-400 hover:text-cyan-300 border border-cyan-900/40'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Lúcidos</span>
          </button>

          <button
            onClick={() => setActiveFilter('favorites')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeFilter === 'favorites'
                ? 'bg-rose-600 text-white shadow-md shadow-rose-700/30'
                : 'bg-night-900/70 text-rose-400 hover:text-rose-300 border border-rose-900/40'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            <span>Favoritos</span>
          </button>

          <button
            onClick={() => setActiveFilter('pinned')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeFilter === 'pinned'
                ? 'bg-amber-600 text-white shadow-md shadow-amber-700/30'
                : 'bg-night-900/70 text-amber-400 hover:text-amber-300 border border-amber-900/40'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
            <span>Fijados</span>
          </button>

          <button
            onClick={() => setActiveFilter('nightmare')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl font-medium transition-all ${
              activeFilter === 'nightmare'
                ? 'bg-purple-900 text-white shadow-md shadow-purple-950'
                : 'bg-night-900/70 text-purple-400 hover:text-purple-300 border border-purple-900/40'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Pesadillas</span>
          </button>
        </div>

        {/* Total results info */}
        <span className="text-[11px] text-slate-400 shrink-0 font-medium hidden sm:inline">
          {totalResults} {totalResults === 1 ? 'sueño encontrado' : 'sueños encontrados'}
        </span>
      </div>

      {/* Active Selected Tag Banner */}
      {selectedTag && (
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-violet-950/80 border border-violet-700/50 text-xs">
          <Tag className="w-3.5 h-3.5 text-violet-400" />
          <span className="text-slate-300">Filtrando por etiqueta:</span>
          <span className="font-bold text-violet-200">#{selectedTag}</span>
          <button
            onClick={() => setSelectedTag(null)}
            className="ml-auto p-0.5 rounded text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
