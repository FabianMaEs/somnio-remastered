import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { DreamCard } from './DreamCard';

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

export function CalendarView({
  dreams,
  privacyMode,
  onSelectTag,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePin,
  onAddNewDreamWithDate
}) {
  const [currentDate, setCurrentDate] = useState(() => {
    if (dreams.length > 0) {
      return new Date(dreams[0].timestamp * 1000);
    }
    return new Date();
  });

  const [selectedDay, setSelectedDay] = useState(null);
  const detailsRef = useRef(null);

  const dreamsByDate = useMemo(() => {
    const map = new Map();
    dreams.forEach((dream) => {
      const d = new Date(dream.timestamp * 1000);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      if (!map.has(key)) {
        map.set(key, []);
      }
      map.get(key).push(dream);
    });
    return map;
  }, [dreams]);

  useEffect(() => {
    if (selectedDay && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedDay]);

  const streakStats = useMemo(() => {
    if (dreams.length === 0) return { current: 0, max: 0 };

    const uniqueDays = Array.from(dreamsByDate.keys()).sort();
    let maxStreak = 1;
    let tempStreak = 1;

    for (let i = 1; i < uniqueDays.length; i++) {
      const prev = new Date(uniqueDays[i - 1]);
      const curr = new Date(uniqueDays[i]);
      const diffDays = Math.round((curr - prev) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        tempStreak++;
        if (tempStreak > maxStreak) maxStreak = tempStreak;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }

    return { current: tempStreak, max: maxStreak };
  }, [dreamsByDate]);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const daysInMonth = lastDayOfMonth.getDate();

  let startingDayOfWeek = firstDayOfMonth.getDay() - 1;
  if (startingDayOfWeek === -1) startingDayOfWeek = 6;

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
  };

  const rawMonthName = currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
  const monthName = rawMonthName.charAt(0).toUpperCase() + rawMonthName.slice(1);

  const selectedDateKey = selectedDay
    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : null;
  const selectedDayDreams = selectedDateKey ? dreamsByDate.get(selectedDateKey) || [] : [];

  return (
    <div className="space-y-4">
      {/* Month Header & Controls */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h1 className="text-title font-bold text-ink whitespace-nowrap">
            {monthName}
          </h1>
          <span className="px-2.5 py-1 rounded-lg bg-surface border border-line text-meta font-mono text-ink-muted whitespace-nowrap">
            Racha {streakStats.max}d
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label="Mes anterior"
              className="w-9 h-9 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink flex items-center justify-center"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setCurrentDate(new Date());
                setSelectedDay(null);
              }}
              className="h-9 px-3 rounded-lg bg-surface border border-line text-meta font-medium text-ink whitespace-nowrap"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label="Mes siguiente"
              className="w-9 h-9 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink flex items-center justify-center"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <span className="text-meta text-ink-subtle whitespace-nowrap">
            Toca un día
          </span>
        </div>
      </div>

      {/* Calendar Grid (No Moon Phases) */}
      <div className="bg-surface border border-line rounded-xl p-3">
        <div className="grid grid-cols-7 gap-1.5 mb-2 text-center">
          {WEEKDAYS.map((day, idx) => (
            <div key={idx} className="text-meta font-medium text-ink-subtle py-1">
              {day}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: startingDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-12" />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayDreams = dreamsByDate.get(dateKey) || [];
            const hasDreams = dayDreams.length > 0;
            const isSelected = selectedDay === dayNum;
            const hasLucid = dayDreams.some((d) => d.dreamType === 'lucid' || (d.lucidity && d.lucidity >= 4));
            const dotCount = Math.min(dayDreams.length, 3);

            return (
              <button
                key={dayNum}
                type="button"
                onClick={() => setSelectedDay(selectedDay === dayNum ? null : dayNum)}
                className={`h-12 rounded-lg border flex flex-col items-center justify-center gap-1 transition-colors ${
                  isSelected
                    ? 'bg-accent border-accent text-white'
                    : hasDreams
                    ? hasLucid
                      ? 'bg-lucid-bg border-lucid-line text-ink'
                      : 'bg-elevated border-line-strong text-ink'
                    : 'bg-canvas border-line text-ink-subtle'
                }`}
              >
                <span className="text-meta font-mono font-semibold leading-none">{dayNum}</span>

                {hasDreams && (
                  <span className="flex items-center gap-0.5">
                    {Array.from({ length: dotCount }).map((_, dotIdx) => (
                      <span
                        key={dotIdx}
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected
                            ? 'bg-white'
                            : hasLucid
                            ? 'bg-lucid-ink'
                            : 'bg-accent'
                        }`}
                      />
                    ))}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Dreams */}
      {selectedDay && (
        <section ref={detailsRef} className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h2 className="text-body font-semibold text-ink truncate">
                {selectedDay} de {rawMonthName}
              </h2>
              <span className="text-meta text-ink-muted whitespace-nowrap">
                {selectedDayDreams.length} {selectedDayDreams.length === 1 ? 'sueño' : 'sueños'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
                  if (onAddNewDreamWithDate) onAddNewDreamWithDate(dateStr);
                }}
                className="h-9 px-3 rounded-lg bg-accent text-white text-meta font-semibold inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                aria-label="Cerrar día"
                className="w-9 h-9 rounded-lg bg-surface border border-line text-ink-muted hover:text-ink flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {selectedDayDreams.length === 0 ? (
            <div className="bg-surface border border-line rounded-xl p-6 text-center">
              <p className="text-meta text-ink-muted">No hay sueños registrados este día.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {selectedDayDreams.map((dream) => (
                <DreamCard
                  key={dream.id}
                  dream={dream}
                  privacyMode={privacyMode}
                  onSelectTag={onSelectTag}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onToggleFavorite={onToggleFavorite}
                  onTogglePin={onTogglePin}
                />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
