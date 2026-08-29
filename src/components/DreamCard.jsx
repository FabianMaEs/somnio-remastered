import React, { useState, useEffect } from 'react';
import { Star, Pin, Heart, Edit3, Trash2, Copy, Check, Sparkles, AlertTriangle, Compass, Ghost, Eye, EyeOff } from 'lucide-react';

const MOOD_MAP = {
  euphoric: { emoji: '😄', label: 'Eufórico / Feliz' },
  peaceful: { emoji: '😌', label: 'Pacífico / Tranquilo' },
  neutral: { emoji: '😐', label: 'Neutral' },
  fearful: { emoji: '😨', label: 'Miedo / Angustia' },
  sad: { emoji: '😢', label: 'Triste / Melancólico' },
  frustrated: { emoji: '😡', label: 'Frustrado / Enojado' },
  confused: { emoji: '🌀', label: 'Confuso / Surreal' },
  mystical: { emoji: '✨', label: 'Místico / Espiritual' }
};

const TYPE_MAP = {
  normal: { label: 'Normal', color: 'bg-slate-800 text-slate-300 border-slate-700' },
  lucid: { label: 'Lúcido', color: 'bg-cyan-950/70 text-cyan-300 border-cyan-500/40', icon: Sparkles },
  nightmare: { label: 'Pesadilla', color: 'bg-rose-950/70 text-rose-300 border-rose-500/40', icon: AlertTriangle },
  recurring: { label: 'Recurrente', color: 'bg-amber-950/70 text-amber-300 border-amber-500/40' },
  astral: { label: 'Viaje Astral', color: 'bg-indigo-950/70 text-indigo-300 border-indigo-500/40', icon: Compass },
  false_awakening: { label: 'Falso Despertar', color: 'bg-purple-950/70 text-purple-300 border-purple-500/40', icon: Ghost },
  sleep_paralysis: { label: 'Parálisis', color: 'bg-red-950/70 text-red-300 border-red-500/40' },
  premonitory: { label: 'Premonitorio', color: 'bg-teal-950/70 text-teal-300 border-teal-500/40' }
};

export function DreamCard({
  dream,
  privacyMode,
  searchQuery,
  onSelectTag,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePin
}) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [isRevealed, setIsRevealed] = useState(false);

  // Reset revealed state if global privacyMode is toggled
  useEffect(() => {
    if (!privacyMode) {
      setIsRevealed(true);
    } else {
      setIsRevealed(false);
    }
  }, [privacyMode]);

  const dateObj = new Date(dream.timestamp * 1000);
  const formattedDate = dateObj.toLocaleDateString('es-ES', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  const formattedTime = dateObj.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const wordCount = dream.text ? dream.text.trim().split(/\s+/).length : 0;
  const isLong = dream.text && dream.text.length > 280;
  const textToShow = !expanded && isLong ? dream.text.substring(0, 280) + '...' : dream.text;

  const typeInfo = TYPE_MAP[dream.dreamType] || TYPE_MAP.normal;
  const moodInfo = MOOD_MAP[dream.mood] || MOOD_MAP.neutral;
  const TypeIcon = typeInfo.icon;

  const isCurrentlyBlurred = privacyMode && !isRevealed;

  const handleCopy = () => {
    const textToCopy = `${dream.title}\n${formattedDate} ${formattedTime}\n\n${dream.text}\n\nTags: ${(dream.tags || []).map(t => `#${t}`).join(' ')}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Resaltado de texto para búsquedas
  const renderHighlightedText = (text) => {
    if (!searchQuery || !searchQuery.trim()) {
      return text;
    }
    const query = searchQuery.trim();
    const parts = text.split(new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-amber-400/30 text-amber-200 px-0.5 rounded font-medium">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  return (
    <article className={`glass-card rounded-2xl p-4 sm:p-5 relative transition-all ${
      dream.pinned ? 'border-violet-500/40 bg-violet-950/25 shadow-lg shadow-violet-950/30' : ''
    }`}>
      
      {/* Top Header Row: Date & Action buttons */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="text-xs font-semibold text-slate-400 capitalize">
          {formattedDate} • {formattedTime}
        </span>

        {/* Quick action buttons with shrink-0 and aspect-square */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            onClick={() => onTogglePin(dream.id)}
            title={dream.pinned ? 'Desfijar' : 'Fijar al inicio'}
            className={`w-7 h-7 shrink-0 aspect-square rounded-lg flex items-center justify-center transition-colors ${
              dream.pinned ? 'text-violet-400 bg-violet-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Pin className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onToggleFavorite(dream.id)}
            title={dream.favorite ? 'Quitar de favoritos' : 'Favorito'}
            className={`w-7 h-7 shrink-0 aspect-square rounded-lg flex items-center justify-center transition-colors ${
              dream.favorite ? 'text-rose-400 bg-rose-500/20' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
            }`}
          >
            <Heart className={`w-3.5 h-3.5 ${dream.favorite ? 'fill-rose-400' : ''}`} />
          </button>
          <button
            onClick={handleCopy}
            title="Copiar texto"
            className="w-7 h-7 shrink-0 aspect-square rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-200 hover:bg-white/5 transition-colors"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={() => onEdit(dream)}
            title="Editar sueño"
            className="w-7 h-7 shrink-0 aspect-square rounded-lg flex items-center justify-center text-slate-400 hover:text-violet-300 hover:bg-violet-500/10 transition-colors"
          >
            <Edit3 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onDelete(dream.id)}
            title="Eliminar sueño"
            className="w-7 h-7 shrink-0 aspect-square rounded-lg flex items-center justify-center text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Badges Row: Moon, Type, Mood */}
      <div className="flex items-center gap-1.5 flex-wrap mb-2.5">
        {dream.moonPhase && (
          <span className="inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-slate-800/80 text-slate-300 border border-slate-700/60" title={dream.moonPhase.desc}>
            <span>{dream.moonPhase.icon}</span>
            <span>{dream.moonPhase.name}</span>
          </span>
        )}
        <span className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full border ${typeInfo.color}`}>
          {TypeIcon && <TypeIcon className="w-3 h-3" />}
          <span>{typeInfo.label}</span>
        </span>
        <span className="text-xs px-1.5 py-0.5 rounded bg-night-800 text-slate-300 border border-slate-700/50" title={moodInfo.label}>
          {moodInfo.emoji}
        </span>
      </div>

      {/* Dream Title */}
      <h3 className="font-semibold text-base sm:text-lg text-slate-100 leading-snug mb-2">
        {dream.title}
      </h3>

      {/* Dream Text Body with Privacy Control */}
      <div className={`my-2 text-slate-300 text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
        isCurrentlyBlurred ? 'privacy-blur select-none' : ''
      }`}>
        {renderHighlightedText(textToShow)}
      </div>

      {/* Privacy Unblur & Read Full Text Toggle Buttons */}
      <div className="mt-2 mb-3 flex items-center gap-3">
        {isLong ? (
          <button
            onClick={() => {
              if (isCurrentlyBlurred) {
                setIsRevealed(true);
                setExpanded(true);
              } else {
                setExpanded(!expanded);
              }
            }}
            className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1.5"
          >
            {isCurrentlyBlurred ? (
              <>
                <Eye className="w-3.5 h-3.5 text-violet-400" />
                <span>Leer sueño completo</span>
              </>
            ) : expanded ? (
              'Mostrar menos'
            ) : (
              'Leer sueño completo →'
            )}
          </button>
        ) : (
          privacyMode && (
            <button
              onClick={() => setIsRevealed(!isRevealed)}
              className="text-xs font-semibold text-violet-400 hover:text-violet-300 flex items-center gap-1.5"
            >
              {isCurrentlyBlurred ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-violet-400" />
                  <span>Ver sueño</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-400">Ocultar de nuevo</span>
                </>
              )}
            </button>
          )
        )}
      </div>

      {/* Lucidity, Clarity & Tags Footer */}
      <div className="flex items-center justify-between border-t border-slate-800/80 pt-2.5 mt-2 flex-wrap gap-2 text-xs">
        <div className="flex items-center gap-3 text-slate-400 flex-wrap">
          <div className="flex items-center gap-1" title={`Nivel de Lucidez: ${dream.lucidity || 1}/5`}>
            <span className="text-[11px] text-slate-400 font-medium">Lucidez:</span>
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-3 h-3 ${
                    star <= (dream.lucidity || 1)
                      ? 'text-cyan-400 fill-cyan-400'
                      : 'text-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1" title={`Claridad/Viveza: ${dream.clarity || 3}/5`}>
            <span className="text-[11px] text-slate-400 font-medium">Claridad:</span>
            <div className="flex items-center">
              {[1, 2, 3, 4, 5].map((c) => (
                <span
                  key={c}
                  className={`inline-block w-1.5 h-2 mx-0.5 rounded-sm ${
                    c <= (dream.clarity || 3) ? 'bg-violet-400' : 'bg-slate-700'
                  }`}
                />
              ))}
            </div>
          </div>

          <span className="text-[11px] text-slate-500">
            {wordCount} palabras
          </span>
        </div>

        {/* Characters & Tags Container */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Personajes */}
          {dream.characters && dream.characters.length > 0 && (
            dream.characters.map((char, idx) => (
              <button
                key={`char-${idx}`}
                onClick={() => onSelectTag(char)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-950/80 hover:bg-indigo-900 text-indigo-200 border border-indigo-700/60 transition-colors"
                title={`Personaje: ${char}`}
              >
                <span className="text-[10px] text-indigo-400">👤</span>
                <span>{char}</span>
              </button>
            ))
          )}

          {/* Tags & Hashtags */}
          {dream.tags && dream.tags.length > 0 && (
            dream.tags.map((tag, idx) => (
              <button
                key={`tag-${idx}`}
                onClick={() => onSelectTag(tag)}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-violet-950/60 hover:bg-violet-900/80 text-violet-300 border border-violet-800/40 transition-colors"
              >
                #{tag}
              </button>
            ))
          )}
        </div>
      </div>
    </article>
  );
}
