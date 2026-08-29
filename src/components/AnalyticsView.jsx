import React, { useMemo } from 'react';
import { BarChart3, TrendingUp, Sparkles, Star, Users, Brain, Moon, Flame, Heart, AlertTriangle, Tag, User } from 'lucide-react';

export function AnalyticsView({ dreams, onSelectTag }) {
  const stats = useMemo(() => {
    if (dreams.length === 0) return null;

    let totalWords = 0;
    let lucidCount = 0;
    let nightmareCount = 0;
    let astralCount = 0;
    let favoritesCount = 0;
    let luciditySum = 0;
    let claritySum = 0;

    const tagCounts = {};
    const characterCounts = {};
    const yearCounts = {};
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];
    const moonPhaseCounts = {};
    const moodCounts = {};

    dreams.forEach((dream) => {
      const words = dream.text ? dream.text.trim().split(/\s+/).length : 0;
      totalWords += words;

      const luc = Number(dream.lucidity) || 1;
      const clar = Number(dream.clarity) || 3;
      luciditySum += luc;
      claritySum += clar;

      if (dream.dreamType === 'lucid' || luc >= 4) lucidCount++;
      if (dream.dreamType === 'nightmare') nightmareCount++;
      if (dream.dreamType === 'astral') astralCount++;
      if (dream.favorite) favoritesCount++;

      // Personajes
      (dream.characters || []).forEach((c) => {
        const clean = c.trim();
        if (clean) {
          characterCounts[clean] = (characterCounts[clean] || 0) + 1;
        }
      });

      // Tags
      (dream.tags || []).forEach((t) => {
        const clean = t.trim();
        if (clean) {
          tagCounts[clean] = (tagCounts[clean] || 0) + 1;
        }
      });

      // Fechas
      const d = new Date(dream.timestamp * 1000);
      const year = d.getFullYear();
      yearCounts[year] = (yearCounts[year] || 0) + 1;

      const dayIdx = d.getDay();
      weekdayCounts[dayIdx]++;

      // Luna
      const moonName = dream.moonPhase?.name || 'Desconocida';
      moonPhaseCounts[moonName] = (moonPhaseCounts[moonName] || 0) + 1;

      // Mood
      const mood = dream.mood || 'neutral';
      moodCounts[mood] = (moodCounts[mood] || 0) + 1;
    });

    const avgWords = Math.round(totalWords / dreams.length);
    const avgLucidity = (luciditySum / dreams.length).toFixed(1);
    const avgClarity = (claritySum / dreams.length).toFixed(1);
    const lucidPercent = Math.round((lucidCount / dreams.length) * 100);

    const sortedCharacters = Object.entries(characterCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const sortedTags = Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const sortedYears = Object.entries(yearCounts)
      .map(([year, count]) => ({ year: Number(year), count }))
      .sort((a, b) => a.year - b.year);

    const maxYearCount = Math.max(...sortedYears.map(y => y.count), 1);

    return {
      totalDreams: dreams.length,
      totalWords,
      avgWords,
      lucidCount,
      nightmareCount,
      astralCount,
      favoritesCount,
      avgLucidity,
      avgClarity,
      lucidPercent,
      sortedCharacters,
      sortedTags,
      sortedYears,
      maxYearCount,
      weekdayCounts,
      moonPhaseCounts,
      moodCounts
    };
  }, [dreams]);

  if (!stats) {
    return (
      <div className="glass-panel rounded-3xl p-12 text-center text-slate-400">
        <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-200">No hay suficientes datos aún</h3>
        <p className="text-sm">Registra o importa sueños para desbloquear el análisis onírico.</p>
      </div>
    );
  }

  const WEEKDAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  const maxDayCount = Math.max(...stats.weekdayCounts, 1);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-5 sm:p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex items-center gap-3 mb-2">
          <div className="p-3 rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-900/40 shrink-0 aspect-square">
            <Brain className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-100">Patrones y Arquetipos Oníricos</h2>
            <p className="text-xs text-slate-400">
              Análisis profundo de {stats.totalDreams} sueños registrados
            </p>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Sueños */}
        <div className="glass-panel rounded-2xl p-4 border border-violet-900/30">
          <div className="flex items-center justify-between text-slate-400 text-xs mb-1.5">
            <span>Total Sueños</span>
            <Moon className="w-4 h-4 text-violet-400 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-slate-100">{stats.totalDreams}</p>
          <p className="text-[11px] text-slate-400 mt-1">~{stats.avgWords} palabras promedio</p>
        </div>

        {/* Lucidez */}
        <div className="glass-panel rounded-2xl p-4 border border-cyan-900/30 bg-cyan-950/20">
          <div className="flex items-center justify-between text-cyan-300 text-xs mb-1.5">
            <span>Tasa de Lucidez</span>
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-cyan-200">{stats.lucidPercent}%</p>
          <p className="text-[11px] text-cyan-400/80 mt-1">{stats.lucidCount} sueños lúcidos</p>
        </div>

        {/* Palabras totales */}
        <div className="glass-panel rounded-2xl p-4 border border-indigo-900/30">
          <div className="flex items-center justify-between text-indigo-300 text-xs mb-1.5">
            <span>Volumen Escrito</span>
            <TrendingUp className="w-4 h-4 text-indigo-400 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-indigo-200">{stats.totalWords.toLocaleString()}</p>
          <p className="text-[11px] text-slate-400 mt-1">palabras en el diario</p>
        </div>

        {/* Pesadillas */}
        <div className="glass-panel rounded-2xl p-4 border border-rose-900/30 bg-rose-950/20">
          <div className="flex items-center justify-between text-rose-300 text-xs mb-1.5">
            <span>Pesadillas / Intensos</span>
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
          </div>
          <p className="text-2xl sm:text-3xl font-extrabold text-rose-200">{stats.nightmareCount}</p>
          <p className="text-[11px] text-rose-400/80 mt-1">{stats.astralCount} viajes astrales</p>
        </div>
      </div>

      {/* Cloud of Recurring Characters */}
      {stats.sortedCharacters.length > 0 && (
        <div className="glass-panel rounded-3xl p-5 sm:p-6 border border-indigo-900/40">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-indigo-400 shrink-0" />
              <h3 className="font-bold text-slate-100 text-base">Personas y Personajes Recurrentes</h3>
            </div>
            <span className="text-xs text-slate-400">Click para filtrar</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            {stats.sortedCharacters.map((char, idx) => {
              const isTop = idx < 4;
              return (
                <button
                  key={char.name}
                  onClick={() => onSelectTag(char.name)}
                  className={`inline-flex items-center gap-1.5 rounded-xl transition-all ${
                    isTop
                      ? 'px-3.5 py-1.5 bg-gradient-to-r from-indigo-600/40 to-violet-600/40 border border-indigo-500/60 text-indigo-100 font-bold text-sm shadow-md shadow-indigo-900/30 hover:scale-105'
                      : 'px-3 py-1 bg-night-850 hover:bg-indigo-900/40 border border-indigo-800/40 text-slate-200 font-medium text-xs'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span>{char.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isTop ? 'bg-indigo-500 text-white font-bold' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {char.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Cloud of Recurring Tags & Themes */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Tag className="w-5 h-5 text-violet-400 shrink-0" />
            <h3 className="font-bold text-slate-100 text-base">Temas y Lugares Recurrentes</h3>
          </div>
          <span className="text-xs text-slate-400">Click para filtrar</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {stats.sortedTags.map((tag, idx) => {
            const isTop = idx < 5;
            const isMid = idx >= 5 && idx < 15;
            return (
              <button
                key={tag.name}
                onClick={() => onSelectTag(tag.name)}
                className={`inline-flex items-center gap-1.5 rounded-xl transition-all ${
                  isTop
                    ? 'px-3.5 py-1.5 bg-gradient-to-r from-violet-600/40 to-sky-600/40 border border-violet-500/60 text-violet-200 font-bold text-sm shadow-md shadow-violet-900/30 hover:scale-105'
                    : isMid
                    ? 'px-3 py-1 bg-night-850 hover:bg-violet-900/40 border border-violet-800/40 text-slate-200 font-medium text-xs'
                    : 'px-2.5 py-0.5 bg-night-900 hover:bg-night-800 border border-slate-800 text-slate-400 text-xs'
                }`}
              >
                <span>#{tag.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isTop ? 'bg-violet-500 text-white font-bold' : 'bg-slate-800 text-slate-300'
                }`}>
                  {tag.count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dreams Timeline by Year */}
      <div className="glass-panel rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-indigo-400 shrink-0" />
          <h3 className="font-bold text-slate-100 text-base">Evolución Histórica por Año (2017 - 2026)</h3>
        </div>

        <div className="space-y-3">
          {stats.sortedYears.map((item) => {
            const percent = Math.round((item.count / stats.maxYearCount) * 100);
            return (
              <div key={item.year} className="flex items-center gap-3 text-xs">
                <span className="w-12 font-mono font-bold text-slate-300 shrink-0">{item.year}</span>
                <div className="flex-1 h-6 bg-night-900 rounded-lg overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-violet-600 to-sky-500 rounded-md transition-all duration-500 flex items-center justify-end pr-2 text-[10px] font-bold text-white shadow-sm"
                    style={{ width: `${Math.max(percent, 8)}%` }}
                  >
                    {item.count}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Weekday frequency & Moon correlation */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Dreams by Day of the Week */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center gap-2">
            <CalendarIconCustom className="w-4 h-4 text-violet-400 shrink-0" />
            Recuerdo por Día de la Semana
          </h3>
          <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4">
            {stats.weekdayCounts.map((count, idx) => {
              const heightPercent = Math.round((count / maxDayCount) * 100);
              return (
                <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-[10px] font-mono text-slate-400 font-bold">{count}</span>
                  <div className="w-full bg-night-900 rounded-lg p-0.5 flex flex-col justify-end h-24">
                    <div
                      className="w-full bg-violet-600 rounded-md transition-all"
                      style={{ height: `${Math.max(heightPercent, 10)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-400">{WEEKDAY_NAMES[idx]}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Moon Phase Correlation */}
        <div className="glass-panel rounded-3xl p-5 sm:p-6">
          <h3 className="font-bold text-slate-100 text-sm mb-4 flex items-center gap-2">
            <Moon className="w-4 h-4 text-sky-400 shrink-0" />
            Fases Lunares y Sueños
          </h3>
          <div className="space-y-2.5 text-xs">
            {Object.entries(stats.moonPhaseCounts).map(([phase, count]) => (
              <div key={phase} className="flex items-center justify-between py-1 border-b border-slate-800/60">
                <span className="text-slate-300 font-medium">{phase}</span>
                <span className="font-bold text-violet-300 px-2 py-0.5 rounded-full bg-violet-950/80 border border-violet-800/40">
                  {count} {count === 1 ? 'sueño' : 'sueños'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}

function CalendarIconCustom({ className }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}
