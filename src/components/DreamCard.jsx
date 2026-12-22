import React, { useState, useEffect, memo } from 'react';
import { Pin, Heart, Edit3, Trash2, Eye, EyeOff, User, ChevronDown, ChevronUp } from 'lucide-react';

const MOOD_LABELS = {
  euphoric: 'Eufórico',
  peaceful: 'Pacífico',
  neutral: 'Neutral',
  fearful: 'Miedo',
  sad: 'Triste',
  frustrated: 'Enojado',
  confused: 'Confuso',
  mystical: 'Místico'
};

const TYPE_MAP = {
  normal: { label: 'Normal', className: 'bg-elevated text-ink-muted border-line' },
  lucid: { label: 'Lúcido', className: 'bg-lucid-bg text-lucid-ink border-lucid-line' },
  nightmare: { label: 'Pesadilla', className: 'bg-danger-bg text-danger-ink border-danger-line' },
  recurring: { label: 'Recurrente', className: 'bg-warn-bg text-warn-ink border-warn-line' },
  astral: { label: 'Astral', className: 'bg-accent-soft text-ink border-accent' },
  false_awakening: { label: 'Falso despertar', className: 'bg-elevated text-ink border-line-strong' },
  sleep_paralysis: { label: 'Parálisis', className: 'bg-danger-bg text-danger-ink border-danger-line' },
  premonitory: { label: 'Premonitorio', className: 'bg-lucid-bg text-lucid-ink border-lucid-line' }
};

const LUCIDITY_TEXT = {
  1: 'Inconsciente',
  2: 'Sospecha leve',
  3: 'Consciente',
  4: 'Control parcial',
  5: 'Control total'
};

const CLARITY_TEXT = {
  1: 'borroso',
  2: 'fragmentado',
  3: 'normal',
  4: 'nítido',
  5: 'hiperrealista'
};

function getTextPreview(text = '', maxWords = 20) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { preview: '', isTruncated: false };
  }
  const words = trimmed.split(/\s+/);
  if (words.length <= maxWords) {
    return { preview: trimmed, isTruncated: false };
  }
  return {
    preview: words.slice(0, maxWords).join(' ') + '...',
    isTruncated: true
  };
}

export const DreamCard = memo(function DreamCard({
  dream,
  privacyMode,
  searchQuery,
  compactMode = false,
  onSelectTag,
  onEdit,
  onDelete,
  onToggleFavorite,
  onTogglePin
}) {
  const [expanded, setExpanded] = useState(false);
  const [isRevealed, setIsRevealed] = useState(!privacyMode);

  useEffect(() => {
    setIsRevealed(!privacyMode);
  }, [privacyMode]);

  useEffect(() => {
    setExpanded(false);
  }, [compactMode]);

  const dateObj = new Date(dream.timestamp * 1000);
  const formattedDate = dateObj.toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
  const formattedTime = dateObj.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const { preview, isTruncated } = getTextPreview(dream.text, 20);
  const textToShow = expanded ? dream.text : preview;

  const typeInfo = TYPE_MAP[dream.dreamType] || TYPE_MAP.normal;
  const moodLabel = dream.mood && dream.mood !== 'neutral' ? MOOD_LABELS[dream.mood] : null;
  const lucidityVal = Math.min(5, Math.max(1, Number(dream.lucidity) || 1));
  const clarityVal = Math.min(5, Math.max(1, Number(dream.clarity) || 3));
  const qualityText = `${LUCIDITY_TEXT[lucidityVal]} ${CLARITY_TEXT[clarityVal]}`;

  const isCurrentlyBlurred = privacyMode && !isRevealed;

  const renderHighlightedText = (text) => {
    if (!searchQuery || !searchQuery.trim() || !text) {
      return text;
    }
    const query = searchQuery.trim();
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
    return parts.map((part, i) =>
      part.toLowerCase() === query.toLowerCase() ? (
        <mark key={i} className="bg-warn-bg text-warn-ink px-0.5 rounded">
          {part}
        </mark>
      ) : (
        part
      )
    );
  };

  if (compactMode && !expanded) {
    return (
      <article
        onClick={() => setExpanded(true)}
        className={`bg-surface border rounded-xl px-3.5 py-3 cursor-pointer active:bg-elevated transition-colors ${
          dream.pinned ? 'border-accent' : 'border-line'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-meta font-mono text-ink-subtle whitespace-nowrap">
              {formattedDate} · {formattedTime}
            </span>
            {dream.pinned && <Pin className="w-3.5 h-3.5 text-accent shrink-0" />}
            {dream.favorite && <Heart className="w-3.5 h-3.5 text-danger-ink fill-danger-ink shrink-0" />}
          </div>
          <ChevronDown className="w-4 h-4 text-ink-subtle shrink-0" />
        </div>

        <h3 className={`text-body font-semibold text-ink mt-1 break-words ${isCurrentlyBlurred ? 'privacy-blur' : ''}`}>
          {renderHighlightedText(dream.title)}
        </h3>
      </article>
    );
  }

  return (
    <article
      className={`bg-surface border rounded-xl p-3.5 transition-colors ${
        dream.pinned ? 'border-accent' : 'border-line'
      }`}
    >
      {/* Top Meta & Actions (sin botón copiar) */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-meta font-mono text-ink-muted whitespace-nowrap">
          {formattedDate} · {formattedTime}
        </span>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onTogglePin(dream.id)}
            aria-label={dream.pinned ? 'Desfijar sueño' : 'Fijar sueño'}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              dream.pinned ? 'text-accent bg-accent-soft' : 'text-ink-subtle hover:text-ink'
            }`}
          >
            <Pin className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onToggleFavorite(dream.id)}
            aria-label={dream.favorite ? 'Quitar de favoritos' : 'Marcar favorito'}
            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
              dream.favorite ? 'text-danger-ink bg-danger-bg' : 'text-ink-subtle hover:text-ink'
            }`}
          >
            <Heart className={`w-4 h-4 ${dream.favorite ? 'fill-danger-ink' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => onEdit(dream)}
            aria-label="Editar sueño"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-subtle hover:text-ink transition-colors"
          >
            <Edit3 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onDelete(dream.id)}
            aria-label="Eliminar sueño"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-subtle hover:text-danger-ink transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Dream Title */}
      <h3 className="text-body font-semibold text-ink mt-1.5 break-words">
        {renderHighlightedText(dream.title)}
      </h3>

      {/* Dream Body (20 words preview or full text) */}
      {textToShow && (
        <p
          className={`text-body text-ink-muted mt-1.5 whitespace-pre-line break-words ${
            isCurrentlyBlurred ? 'privacy-blur' : ''
          }`}
        >
          {renderHighlightedText(textToShow)}
        </p>
      )}

      {/* Expand / Collapse / Privacy Controls */}
      {(isTruncated || compactMode || privacyMode) && (
        <div className="mt-2 flex items-center gap-4">
          {(isTruncated || compactMode) && (
            <button
              type="button"
              onClick={() => {
                if (isCurrentlyBlurred) {
                  setIsRevealed(true);
                  setExpanded(true);
                } else {
                  setExpanded(!expanded);
                }
              }}
              className="text-meta font-medium text-accent inline-flex items-center gap-1 whitespace-nowrap"
            >
              <span>{expanded ? 'Colapsar' : 'Leer completo'}</span>
              {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          )}

          {privacyMode && (
            <button
              type="button"
              onClick={() => setIsRevealed(!isRevealed)}
              className="text-meta font-medium text-ink-muted hover:text-ink inline-flex items-center gap-1 whitespace-nowrap"
            >
              {isCurrentlyBlurred ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
              <span>{isCurrentlyBlurred ? 'Mostrar' : 'Ocultar'}</span>
            </button>
          )}
        </div>
      )}

      {/* Card Footer: flex column -> (1) etiquetas, lugares, personas; (2) lucidez y claridad en texto */}
      <div className="mt-3 pt-2.5 border-t border-line flex flex-col gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={`px-2 py-0.5 rounded-md border text-meta font-medium whitespace-nowrap ${typeInfo.className}`}>
            {typeInfo.label}
          </span>

          {moodLabel && (
            <span className="px-2 py-0.5 rounded-md bg-elevated border border-line text-meta text-ink-muted whitespace-nowrap">
              {moodLabel}
            </span>
          )}

          {(dream.characters || []).map((char, idx) => (
            <button
              key={`char-${idx}`}
              type="button"
              onClick={() => onSelectTag(char)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-accent-soft border border-line-strong text-meta text-ink whitespace-nowrap"
            >
              <User className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{char}</span>
            </button>
          ))}

          {(dream.tags || []).map((tag, idx) => {
            const cleanTag = tag.replace(/^#+/, '');
            return (
              <button
                key={`tag-${idx}`}
                type="button"
                onClick={() => onSelectTag(cleanTag)}
                className="px-2 py-0.5 rounded-md bg-elevated border border-line text-meta text-ink-muted hover:text-ink whitespace-nowrap"
              >
                {cleanTag}
              </button>
            );
          })}
        </div>

        <div className="text-meta text-ink-subtle">
          {qualityText}
        </div>
      </div>
    </article>
  );
});
