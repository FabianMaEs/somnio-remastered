import React, { useState, useMemo, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import { DreamCard } from './DreamCard';

export function OnThisDayPage({
  onBack,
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

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const [monthStr, dayStr] = selectedDate.split('-');
  const targetMonth = Number(monthStr) - 1;
  const targetDay = Number(dayStr);

  const matchedDreams = useMemo(() => {
    return dreams
      .filter((dream) => {
        const d = new Date(dream.timestamp * 1000);
        return d.getMonth() === targetMonth && d.getDate() === targetDay;
      })
      .sort((a, b) => b.timestamp - a.timestamp);
  }, [dreams, targetMonth, targetDay]);

  const suggestions = useMemo(() => {
    if (matchedDreams.length > 0) return [];
    const dateMap = new Map();
    dreams.forEach((dream) => {
      const d = new Date(dream.timestamp * 1000);
      const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      dateMap.set(key, (dateMap.get(key) || 0) + 1);
    });
    return Array.from(dateMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([k, count]) => {
        const [m, day] = k.split('-');
        const dummyDate = new Date(2024, Number(m) - 1, Number(day));
        const formatted = dummyDate.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
        return { key: k, formatted, count };
      });
  }, [dreams, matchedDreams]);

  const displayDateName = new Date(2024, targetMonth, targetDay).toLocaleDateString('es-ES', {
    month: 'long',
    day: 'numeric'
  });

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="sticky top-0 z-30 w-full bg-canvas border-b border-line">
        <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            className="h-9 pr-2 -ml-1 rounded-lg text-ink inline-flex items-center gap-1.5 text-body font-medium whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>Atrás</span>
          </button>

          <h1 className="text-body font-semibold text-ink whitespace-nowrap">Un día como hoy</h1>

          <span className="text-meta font-mono text-ink-subtle whitespace-nowrap">
            {matchedDreams.length}
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 py-4 pb-10 space-y-4">
        <p className="text-meta text-ink-muted">{displayDateName}</p>

        {matchedDreams.length === 0 ? (
          <div className="bg-surface border border-line rounded-xl p-6 text-center space-y-4">
            <div className="space-y-1">
              <h2 className="text-body font-semibold text-ink">Sin recuerdos este día</h2>
              <p className="text-meta text-ink-muted">
                No tienes sueños registrados el {displayDateName}.
              </p>
            </div>

            {suggestions.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-line">
                <span className="block text-meta text-ink-subtle">Fechas con más sueños</span>
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  {suggestions.map((sug) => (
                    <button
                      key={sug.key}
                      type="button"
                      onClick={() => setSelectedDate(sug.key)}
                      className="px-3 py-1.5 rounded-lg bg-elevated border border-line text-meta text-ink inline-flex items-center gap-1.5 whitespace-nowrap"
                    >
                      <span className="capitalize">{sug.formatted}</span>
                      <span className="font-mono text-ink-subtle">{sug.count}</span>
                    </button>
                  ))}
                </div>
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
                  <span className="block text-meta font-mono text-ink-muted">
                    {yearsAgo > 0
                      ? `Hace ${yearsAgo} ${yearsAgo === 1 ? 'año' : 'años'} · ${dreamYear}`
                      : `Este año · ${dreamYear}`}
                  </span>
                  <DreamCard
                    dream={dream}
                    privacyMode={privacyMode}
                    onSelectTag={(t) => {
                      onSelectTag(t);
                      onBack();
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
      </main>
    </div>
  );
}
