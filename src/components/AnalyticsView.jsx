import React, { useMemo, useState } from 'react';
import { User } from 'lucide-react';
import { cleanTagName } from '../services/db';

const WEEKDAY_NAMES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

export function AnalyticsView({ dreams, onSelectTag }) {
  const [showAllTags, setShowAllTags] = useState(false);

  const stats = useMemo(() => {
    if (dreams.length === 0) return null;

    let totalWords = 0;
    let lucidCount = 0;
    let nightmareCount = 0;
    let astralCount = 0;

    const tagCounts = {};
    const characterCounts = {};
    const yearCounts = {};
    const weekdayCounts = [0, 0, 0, 0, 0, 0, 0];

    dreams.forEach((dream) => {
      const words = dream.text ? dream.text.trim().split(/\s+/).filter(Boolean).length : 0;
      totalWords += words;

      const luc = Number(dream.lucidity) || 1;
      if (dream.dreamType === 'lucid' || luc >= 4) lucidCount++;
      if (dream.dreamType === 'nightmare') nightmareCount++;
      if (dream.dreamType === 'astral') astralCount++;

      (dream.characters || []).forEach((c) => {
        const clean = String(c).trim();
        if (clean) {
          characterCounts[clean] = (characterCounts[clean] || 0) + 1;
        }
      });

      (dream.tags || []).forEach((t) => {
        const clean = cleanTagName(t);
        if (clean) {
          tagCounts[clean] = (tagCounts[clean] || 0) + 1;
        }
      });

      const d = new Date(dream.timestamp * 1000);
      const year = d.getFullYear();
      yearCounts[year] = (yearCounts[year] || 0) + 1;
      weekdayCounts[d.getDay()]++;
    });

    const avgWords = Math.round(totalWords / dreams.length);
    const lucidPercent = Math.round((lucidCount / dreams.length) * 100);

    const sortedCharacters = Object.entries(characterCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const sortedTags = Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);

    const sortedYears = Object.entries(yearCounts)
      .map(([year, count]) => ({ year: Number(year), count }))
      .sort((a, b) => b.year - a.year);

    const maxYearCount = Math.max(...sortedYears.map((y) => y.count), 1);
    const maxDayCount = Math.max(...weekdayCounts, 1);

    const minTagCount = sortedTags.length > 0 ? sortedTags[sortedTags.length - 1].count : 1;
    const maxTagCount = sortedTags.length > 0 ? sortedTags[0].count : 1;

    return {
      totalDreams: dreams.length,
      totalWords,
      avgWords,
      lucidCount,
      nightmareCount,
      astralCount,
      lucidPercent,
      sortedCharacters,
      sortedTags,
      minTagCount,
      maxTagCount,
      sortedYears,
      maxYearCount,
      weekdayCounts,
      maxDayCount
    };
  }, [dreams]);

  if (!stats) {
    return (
      <div className="bg-surface border border-line rounded-xl p-8 text-center space-y-1.5">
        <h2 className="text-body font-semibold text-ink">Sin datos suficientes</h2>
        <p className="text-meta text-ink-muted">
          Registra o importa sueños para ver tus patrones y estadísticas.
        </p>
      </div>
    );
  }

  const visibleTags = showAllTags ? stats.sortedTags : stats.sortedTags.slice(0, 24);
  const yearRange =
    stats.sortedYears.length > 1
      ? `${stats.sortedYears[stats.sortedYears.length - 1].year} - ${stats.sortedYears[0].year}`
      : stats.sortedYears[0]?.year || '';

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="space-y-0.5">
        <h1 className="text-title font-bold text-ink">Analíticas</h1>
        <p className="text-meta text-ink-muted">
          Resumen de {stats.totalDreams} {stats.totalDreams === 1 ? 'sueño' : 'sueños'}
        </p>
      </div>

      {/* KPI Grid 2x2 */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="bg-surface border border-line rounded-xl p-3.5 space-y-1">
          <span className="block text-meta text-ink-muted whitespace-nowrap">Total sueños</span>
          <p className="text-title font-mono font-bold text-ink">{stats.totalDreams}</p>
          <span className="block text-meta text-ink-subtle whitespace-nowrap">
            ~{stats.avgWords} pal/sueño
          </span>
        </div>

        <div className="bg-surface border border-line rounded-xl p-3.5 space-y-1">
          <span className="block text-meta text-ink-muted whitespace-nowrap">Lucidez</span>
          <p className="text-title font-mono font-bold text-lucid-ink">{stats.lucidPercent}%</p>
          <span className="block text-meta text-ink-subtle whitespace-nowrap">
            {stats.lucidCount} lúcidos
          </span>
        </div>

        <div className="bg-surface border border-line rounded-xl p-3.5 space-y-1">
          <span className="block text-meta text-ink-muted whitespace-nowrap">Palabras</span>
          <p className="text-title font-mono font-bold text-ink">
            {stats.totalWords.toLocaleString('es-ES')}
          </p>
          <span className="block text-meta text-ink-subtle whitespace-nowrap">escritas</span>
        </div>

        <div className="bg-surface border border-line rounded-xl p-3.5 space-y-1">
          <span className="block text-meta text-ink-muted whitespace-nowrap">Pesadillas</span>
          <p className="text-title font-mono font-bold text-danger-ink">{stats.nightmareCount}</p>
          <span className="block text-meta text-ink-subtle whitespace-nowrap">
            {stats.astralCount} astrales
          </span>
        </div>
      </div>

      {/* Temas y lugares recurrentes — Burbujas proporcionales sin # */}
      {stats.sortedTags.length > 0 && (
        <section className="bg-surface border border-line rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body font-semibold text-ink">Temas y lugares</h2>
            <span className="text-meta text-ink-subtle whitespace-nowrap">Toca para filtrar</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 py-2">
            {visibleTags.map((tag) => {
              const sqrtMin = Math.sqrt(stats.minTagCount);
              const sqrtMax = Math.sqrt(stats.maxTagCount);
              const norm =
                sqrtMax === sqrtMin
                  ? 0.5
                  : (Math.sqrt(tag.count) - sqrtMin) / (sqrtMax - sqrtMin);
              const diameter = Math.round(64 + norm * 54);

              const tierClasses =
                norm >= 0.65
                  ? 'bg-accent text-white border-accent'
                  : norm >= 0.3
                  ? 'bg-accent-soft text-ink border-accent'
                  : 'bg-elevated text-ink-muted border-line-strong';

              return (
                <button
                  key={tag.name}
                  type="button"
                  onClick={() => onSelectTag(tag.name)}
                  style={{
                    width: `${diameter}px`,
                    height: `${diameter}px`
                  }}
                  title={`${tag.name}: ${tag.count}`}
                  className={`rounded-full border flex flex-col items-center justify-center text-center p-2 shrink-0 active:scale-95 transition-transform ${tierClasses}`}
                >
                  <span className="text-meta font-semibold leading-tight max-w-full overflow-hidden text-ellipsis line-clamp-2 break-words">
                    {tag.name}
                  </span>
                  <span className="text-meta font-mono opacity-80 leading-none mt-0.5">
                    {tag.count}
                  </span>
                </button>
              );
            })}
          </div>

          {stats.sortedTags.length > 24 && (
            <button
              type="button"
              onClick={() => setShowAllTags(!showAllTags)}
              className="w-full h-9 rounded-lg bg-elevated border border-line text-meta font-medium text-ink-muted hover:text-ink"
            >
              {showAllTags ? 'Mostrar menos' : `Ver todos (${stats.sortedTags.length})`}
            </button>
          )}
        </section>
      )}

      {/* Personas recurrentes */}
      {stats.sortedCharacters.length > 0 && (
        <section className="bg-surface border border-line rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body font-semibold text-ink">Personas recurrentes</h2>
            <span className="text-meta text-ink-subtle whitespace-nowrap">Toca para filtrar</span>
          </div>

          <div className="flex flex-wrap gap-2">
            {stats.sortedCharacters.map((char, idx) => {
              const isTop = idx < 4;
              return (
                <button
                  key={char.name}
                  type="button"
                  onClick={() => onSelectTag(char.name)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-meta font-medium whitespace-nowrap transition-colors ${
                    isTop
                      ? 'bg-accent-soft border-accent text-ink'
                      : 'bg-elevated border-line text-ink-muted hover:text-ink'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span>{char.name}</span>
                  <span className="font-mono text-ink-subtle">{char.count}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Evolución por año */}
      {stats.sortedYears.length > 0 && (
        <section className="bg-surface border border-line rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-body font-semibold text-ink">Por año</h2>
            {yearRange && (
              <span className="text-meta font-mono text-ink-subtle whitespace-nowrap">{yearRange}</span>
            )}
          </div>

          <div className="space-y-2.5">
            {stats.sortedYears.map((item) => {
              const percent = Math.round((item.count / stats.maxYearCount) * 100);
              return (
                <div key={item.year} className="flex items-center gap-3">
                  <span className="w-11 text-meta font-mono text-ink-muted shrink-0">
                    {item.year}
                  </span>
                  <div className="flex-1 h-7 bg-elevated rounded-lg overflow-hidden border border-line">
                    <div
                      className="h-full bg-accent rounded-md flex items-center justify-end pr-2 text-meta font-mono font-semibold text-white"
                      style={{ width: `${Math.max(percent, 14)}%` }}
                    >
                      {item.count}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Recuerdo por día de la semana */}
      <section className="bg-surface border border-line rounded-xl p-4 space-y-3">
        <h2 className="text-body font-semibold text-ink">Por día de la semana</h2>
        <div className="grid grid-cols-7 gap-1.5 items-end h-36 pt-2">
          {stats.weekdayCounts.map((count, idx) => {
            const heightPercent = Math.round((count / stats.maxDayCount) * 100);
            return (
              <div key={idx} className="flex flex-col items-center gap-1.5 h-full justify-end">
                <span className="text-meta font-mono text-ink-subtle leading-none">{count}</span>
                <div className="w-full bg-elevated rounded-md p-0.5 flex flex-col justify-end h-24 border border-line">
                  <div
                    className="w-full bg-accent rounded"
                    style={{ height: `${count > 0 ? Math.max(heightPercent, 10) : 0}%` }}
                  />
                </div>
                <span className="text-meta text-ink-muted whitespace-nowrap">
                  {WEEKDAY_NAMES[idx]}
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
