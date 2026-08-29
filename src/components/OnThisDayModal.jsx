import React, { useState, useMemo } from 'react';
import { X, History, Sparkles, Calendar, Clock, ChevronRight } from 'lucide-react';
import { DreamCard } from './DreamCard';

export function OnThisDayModal({
  isOpen,
  onClose,
  dreams,
  privacyMode,
  onSelectTag,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePin
}) {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return `${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  });

  const [monthStr, dayStr] = selectedDate.split('-');
  const targetMonth = Number(monthStr) - 1;
  const targetDay = Number(dayStr);

  const matchedDreams = useMemo(() => {
    return dreams.filter((dream) => {
      const d = new Date(dream.timestamp * 1000);
      return d.getMonth() === targetMonth && d.getDate() === targetDay;
    }).sort((a, b) => b.timestamp - a.timestamp);
  }, [dreams, targetMonth, targetDay]);

  // Si no hay sueños para hoy, buscar la fecha más cercana o con sueños
  const suggestions = useMemo(() => {
    if (matchedDreams.length > 0) return [];
    // Encontrar fechas con más sueños
    const dateMap = new Map();
    dreams.forEach((dream) => {
      const d = new Date(dream.timestamp * 1000);
      const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dateMap.set(key, (dateMap.get(key) || 0) + 1);
    });
    return Array.from(dateMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([k, count]) => {
        const [m, day] = k.split('-');
        const dummyDate = new Date(2024, Number(m) - 1, Number(day));
        const formatted = dummyDate.toLocaleDateString('es-ES', { month: 'long', day: 'numeric' });
        return { key: k, formatted, count };
      });
  }, [dreams, matchedDreams]);

  if (!isOpen) return null;

  const displayDateName = new Date(2024, targetMonth, targetDay).toLocaleDateString('es-ES', {
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 border border-violet-500/30 flex items-center justify-center text-white shadow-lg shadow-indigo-900/30">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-100 flex items-center gap-2">
                <span>Un Día Como Hoy</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-violet-600/30 text-violet-300 border border-violet-500/40">
                  {matchedDreams.length} recuerdos
                </span>
              </h2>
              <p className="text-xs text-slate-400 capitalize">
                Explora lo que soñaste un {displayDateName} en años anteriores
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          
          {matchedDreams.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center space-y-4">
              <Sparkles className="w-10 h-10 text-violet-400 mx-auto opacity-60" />
              <div>
                <h3 className="font-bold text-slate-200 text-base">Sin registros para el {displayDateName}</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto mt-1">
                  No hay sueños registrados exactamente en esta fecha en años pasados. Prueba seleccionando una fecha con alta actividad:
                </p>
              </div>

              {suggestions.length > 0 && (
                <div className="flex items-center justify-center gap-2 flex-wrap pt-2">
                  {suggestions.map((sug) => (
                    <button
                      key={sug.key}
                      onClick={() => setSelectedDate(sug.key)}
                      className="px-3 py-1.5 rounded-xl bg-violet-950/70 hover:bg-violet-900 border border-violet-700/50 text-violet-200 text-xs font-semibold flex items-center gap-1.5 transition-all"
                    >
                      <Calendar className="w-3.5 h-3.5 text-violet-400" />
                      <span>{sug.formatted}</span>
                      <span className="text-[10px] bg-violet-800/80 px-1.5 py-0.2 rounded-full">
                        {sug.count}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {matchedDreams.map((dream) => {
                const dreamYear = new Date(dream.timestamp * 1000).getFullYear();
                const yearsAgo = new Date().getFullYear() - dreamYear;
                return (
                  <div key={dream.id} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-bold text-violet-400 px-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        Hace {yearsAgo} {yearsAgo === 1 ? 'año' : 'años'} ({dreamYear})
                      </span>
                    </div>
                    <DreamCard
                      dream={dream}
                      privacyMode={privacyMode}
                      onSelectTag={(t) => {
                        onSelectTag(t);
                        onClose();
                      }}
                      onEdit={onEdit}
                      onDelete={onDelete}
                      onToggleFavorite={onToggleFavorite}
                      onTogglePin={onTogglePin}
                    />
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
