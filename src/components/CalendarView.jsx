import React, { useState, useMemo, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles, Flame, Moon, Plus, X } from 'lucide-react';
import { DreamCard } from './DreamCard';
import { getMoonPhase } from '../services/moon';

const WEEKDAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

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

  // Mapear sueños por fecha (formato YYYY-MM-DD)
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

  // Scroll to details when a day is selected
  useEffect(() => {
    if (selectedDay && detailsRef.current) {
      detailsRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [selectedDay]);

  // Cálculo de racha (streak) de días con sueños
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

  const monthName = currentDate.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });

  const selectedDateKey = selectedDay
    ? `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`
    : null;
  const selectedDayDreams = selectedDateKey ? dreamsByDate.get(selectedDateKey) || [] : [];
  const selectedDayMoon = selectedDay ? getMoonPhase(new Date(year, month, selectedDay)) : null;

  return (
    <div className="space-y-5">
      
      {/* Top Banner & Streak */}
      <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 text-violet-300 flex items-center justify-center shrink-0">
              <CalendarIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-100 capitalize">{monthName}</h2>
              <p className="text-[11px] text-slate-400">
                Toca cualquier día para ver o registrar sueños
              </p>
            </div>
          </div>
        </div>

        {/* Month Navigation & Streak info */}
        <div className="flex items-center justify-between sm:justify-end gap-2 w-full sm:w-auto">
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold">
            <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Racha: {streakStats.max} d</span>
          </div>

          <div className="flex items-center gap-1 bg-night-900/90 p-1 rounded-xl border border-violet-900/40 shrink-0">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-2 py-0.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              Hoy
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Calendar Grid */}
      <div className="glass-panel rounded-3xl p-3 sm:p-5">
        
        {/* Weekday Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-2 text-center">
          {WEEKDAYS.map((day, idx) => (
            <div key={idx} className="text-[11px] sm:text-xs font-bold text-slate-400 py-1 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Day Cells Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {/* Empty cells before first day */}
          {Array.from({ length: startingDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} className="h-14 sm:h-20 rounded-xl bg-night-950/20 border border-transparent opacity-20" />
          ))}

          {/* Days of month */}
          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const dayNum = idx + 1;
            const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            const dayDreams = dreamsByDate.get(dateKey) || [];
            const hasDreams = dayDreams.length > 0;
            const isSelected = selectedDay === dayNum;
            const hasLucid = dayDreams.some(d => d.dreamType === 'lucid' || (d.lucidity && d.lucidity >= 4));
            const dayMoon = getMoonPhase(new Date(year, month, dayNum));

            return (
              <button
                key={dayNum}
                onClick={() => setSelectedDay(selectedDay === dayNum ? null : dayNum)}
                className={`h-14 sm:h-20 rounded-xl sm:rounded-2xl p-1.5 sm:p-2 flex flex-col justify-between text-left transition-all relative overflow-hidden ${
                  isSelected
                    ? 'ring-2 ring-violet-400 bg-violet-600/30 shadow-lg shadow-violet-600/30'
                    : hasDreams
                    ? hasLucid
                      ? 'bg-cyan-950/40 border border-cyan-500/50 hover:border-cyan-400'
                      : 'bg-night-900/80 border border-violet-900/40 hover:border-violet-500/60'
                    : 'bg-night-950/40 border border-slate-900 hover:border-slate-800 hover:bg-night-900/40'
                }`}
              >
                {/* Top: Day number & Moon */}
                <div className="flex items-center justify-between w-full">
                  <span className={`text-xs sm:text-sm font-bold ${
                    isSelected ? 'text-white' : hasDreams ? 'text-slate-100' : 'text-slate-400'
                  }`}>
                    {dayNum}
                  </span>
                  <span className="text-[10px] sm:text-xs opacity-75 shrink-0" title={dayMoon.name}>
                    {dayMoon.icon}
                  </span>
                </div>

                {/* Bottom: Clean dream indicator without overflowing pill */}
                <div className="flex items-center justify-between w-full mt-auto">
                  {hasDreams ? (
                    <span className={`inline-flex items-center justify-center text-[10px] sm:text-xs font-bold px-1.5 py-0.2 rounded-md ${
                      hasLucid
                        ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-400/50'
                        : 'bg-violet-600/40 text-violet-200 border border-violet-400/40'
                    }`}>
                      {dayDreams.length} <span className="hidden sm:inline ml-0.5">{dayDreams.length === 1 ? 'sueño' : 'sueños'}</span>
                    </span>
                  ) : (
                    <span className="text-[9px] text-slate-600 opacity-0 group-hover:opacity-100">•</span>
                  )}
                  {hasLucid && <Sparkles className="w-2.5 h-2.5 text-cyan-400 shrink-0 hidden sm:block" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Details Drawer */}
      {selectedDay && (
        <div ref={detailsRef} className="glass-panel rounded-3xl p-4 sm:p-6 space-y-4 animate-in fade-in slide-in-from-top-3 duration-200 border border-violet-500/30">
          <div className="flex items-center justify-between border-b border-violet-900/40 pb-3">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-bold text-base sm:text-lg text-slate-100 capitalize">
                {selectedDay} de {monthName}
              </h3>
              {selectedDayMoon && (
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {selectedDayMoon.icon} {selectedDayMoon.name}
                </span>
              )}
              <span className="text-xs px-2 py-0.5 rounded-full bg-violet-600/30 text-violet-200 border border-violet-500/40 font-semibold">
                {selectedDayDreams.length} {selectedDayDreams.length === 1 ? 'sueño' : 'sueños'}
              </span>
            </div>

            <button
              onClick={() => setSelectedDay(null)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {selectedDayDreams.length === 0 ? (
            <div className="py-8 text-center space-y-3">
              <Moon className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400">No hay sueños registrados para este día.</p>
              <button
                onClick={() => {
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
                  if (onAddNewDreamWithDate) onAddNewDreamWithDate(dateStr);
                }}
                className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-md shadow-violet-900/40 transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar Sueño en este Día</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  onClick={() => {
                    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(selectedDay).padStart(2, '0')}`;
                    if (onAddNewDreamWithDate) onAddNewDreamWithDate(dateStr);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-violet-900/50 hover:bg-violet-800/60 border border-violet-700/50 text-violet-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Añadir otro sueño este día</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4">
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
            </div>
          )}
        </div>
      )}

    </div>
  );
}
