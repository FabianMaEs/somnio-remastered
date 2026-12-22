import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowLeft, Mic, MicOff, X, Plus, User } from 'lucide-react';
import { DreamSpeechRecognition } from '../services/speech';
import { extractHashtags, autoGenerateTitle, cleanTagName } from '../services/db';

const DRAFT_KEY = 'somnio_dream_draft_v1';

export function loadDreamDraft() {
  try {
    const raw = localStorage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const hasContent = Boolean(
      (parsed.title && parsed.title.trim()) ||
      (parsed.text && parsed.text.trim()) ||
      (Array.isArray(parsed.tags) && parsed.tags.length > 0) ||
      (Array.isArray(parsed.characters) && parsed.characters.length > 0)
    );
    return hasContent ? parsed : null;
  } catch {
    return null;
  }
}

export function saveDreamDraft(draft) {
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

export function clearDreamDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

const MOODS = [
  { id: 'neutral', label: 'Neutral' },
  { id: 'euphoric', label: 'Eufórico' },
  { id: 'peaceful', label: 'Pacífico' },
  { id: 'fearful', label: 'Miedo' },
  { id: 'sad', label: 'Triste' },
  { id: 'frustrated', label: 'Enojado' },
  { id: 'confused', label: 'Confuso' },
  { id: 'mystical', label: 'Místico' }
];

const DREAM_TYPES = [
  { id: 'normal', label: 'Normal' },
  { id: 'lucid', label: 'Lúcido' },
  { id: 'nightmare', label: 'Pesadilla' },
  { id: 'recurring', label: 'Recurrente' },
  { id: 'astral', label: 'Astral' },
  { id: 'false_awakening', label: 'Falso despertar' },
  { id: 'sleep_paralysis', label: 'Parálisis' },
  { id: 'premonitory', label: 'Premonitorio' }
];

const LUCIDITY_LABELS = [
  'Inconsciente',
  'Sospecha leve',
  'Consciente',
  'Control parcial',
  'Control total'
];

const CLARITY_LABELS = [
  'Borroso',
  'Fragmentado',
  'Normal',
  'Nítido',
  'Hiperrealista'
];

function toLocalDateInput(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function toLocalTimeInput(dateObj) {
  const hh = String(dateObj.getHours()).padStart(2, '0');
  const mm = String(dateObj.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

function serializeState(s) {
  return JSON.stringify({
    title: s.title,
    text: s.text,
    tags: s.tags,
    characters: s.characters,
    lucidity: s.lucidity,
    clarity: s.clarity,
    mood: s.mood,
    dreamType: s.dreamType,
    dateStr: s.dateStr,
    timeStr: s.timeStr
  });
}

export function DreamEditorPage({
  onBack,
  onSave,
  initialDream = null,
  initialDate = null,
  availableTags = [],
  availableCharacters = []
}) {
  const isEditing = Boolean(initialDream);

  const initialValues = useMemo(() => {
    if (initialDream) {
      const d = new Date(initialDream.timestamp * 1000);
      return {
        title: initialDream.title || '',
        text: initialDream.text || '',
        tags: (initialDream.tags || []).map(cleanTagName).filter(Boolean),
        characters: initialDream.characters || [],
        lucidity: Number(initialDream.lucidity) || 1,
        clarity: Number(initialDream.clarity) || 3,
        mood: initialDream.mood || 'neutral',
        dreamType: initialDream.dreamType || 'normal',
        dateStr: toLocalDateInput(d),
        timeStr: toLocalTimeInput(d),
        restoredFromDraft: false
      };
    }

    const draft = loadDreamDraft();
    const now = new Date();
    if (draft) {
      return {
        title: draft.title || '',
        text: draft.text || '',
        tags: (draft.tags || []).map(cleanTagName).filter(Boolean),
        characters: draft.characters || [],
        lucidity: Number(draft.lucidity) || 1,
        clarity: Number(draft.clarity) || 3,
        mood: draft.mood || 'neutral',
        dreamType: draft.dreamType || 'normal',
        dateStr: initialDate || draft.dateStr || toLocalDateInput(now),
        timeStr: draft.timeStr || toLocalTimeInput(now),
        restoredFromDraft: true
      };
    }

    return {
      title: '',
      text: '',
      tags: [],
      characters: [],
      lucidity: 1,
      clarity: 3,
      mood: 'neutral',
      dreamType: 'normal',
      dateStr: initialDate || toLocalDateInput(now),
      timeStr: toLocalTimeInput(now),
      restoredFromDraft: false
    };
  }, [initialDream, initialDate]);

  const [title, setTitle] = useState(initialValues.title);
  const [text, setText] = useState(initialValues.text);
  const [tags, setTags] = useState(initialValues.tags);
  const [tagInput, setTagInput] = useState('');
  const [characters, setCharacters] = useState(initialValues.characters);
  const [characterInput, setCharacterInput] = useState('');
  const [lucidity, setLucidity] = useState(initialValues.lucidity);
  const [clarity, setClarity] = useState(initialValues.clarity);
  const [mood, setMood] = useState(initialValues.mood);
  const [dreamType, setDreamType] = useState(initialValues.dreamType);
  const [dateStr, setDateStr] = useState(initialValues.dateStr);
  const [timeStr, setTimeStr] = useState(initialValues.timeStr);

  const [restoredDraft, setRestoredDraft] = useState(initialValues.restoredFromDraft);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');

  const initialSnapshotRef = useRef(serializeState(initialValues));
  const speechRef = useRef(null);
  const baseTextRef = useRef('');
  const finalSpokenRef = useRef('');

  // Scroll to top when opening the page
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // Setup Web Speech API
  useEffect(() => {
    speechRef.current = new DreamSpeechRecognition(
      (accumulatedFinal, currentInterim) => {
        finalSpokenRef.current = accumulatedFinal;
        const prefix = baseTextRef.current ? baseTextRef.current.trim() + ' ' : '';
        const interimDisplay = currentInterim ? ` [${currentInterim}]` : '';
        setText(`${prefix}${accumulatedFinal}${interimDisplay}`);
      },
      (listening, error) => {
        setIsRecording(listening);
        if (!listening) {
          const prefix = baseTextRef.current ? baseTextRef.current.trim() + ' ' : '';
          if (finalSpokenRef.current) {
            setText(`${prefix}${finalSpokenRef.current}`.trim());
          }
        }
        if (error) {
          setRecordingError('Micrófono no disponible o permiso denegado');
          setTimeout(() => setRecordingError(''), 4000);
        }
      }
    );

    return () => {
      if (speechRef.current) {
        speechRef.current.stop();
      }
    };
  }, []);

  const currentPayload = useMemo(
    () => ({
      title,
      text,
      tags,
      characters,
      lucidity,
      clarity,
      mood,
      dreamType,
      dateStr,
      timeStr
    }),
    [title, text, tags, characters, lucidity, clarity, mood, dreamType, dateStr, timeStr]
  );

  const hasNewContent = Boolean(
    title.trim() || text.trim() || tags.length > 0 || characters.length > 0
  );

  const isDirty = serializeState(currentPayload) !== initialSnapshotRef.current;

  // Auto-save draft for NEW dreams
  useEffect(() => {
    if (isEditing) return;
    if (hasNewContent) {
      saveDreamDraft(currentPayload);
    } else {
      clearDreamDraft();
    }
  }, [isEditing, hasNewContent, currentPayload]);

  const toggleRecording = () => {
    if (!isRecording) {
      baseTextRef.current = text.replace(/\s*\[.*?\]\s*$/, '').trim();
      finalSpokenRef.current = '';
    }
    if (speechRef.current) {
      speechRef.current.toggle();
    }
  };

  const handleAddCharacter = (raw) => {
    const clean = raw.trim().replace(/^[@#]+/, '');
    if (clean) {
      const formatted = clean.charAt(0).toUpperCase() + clean.slice(1);
      if (!characters.some((c) => c.toLowerCase() === formatted.toLowerCase())) {
        setCharacters([...characters, formatted]);
      }
    }
    setCharacterInput('');
  };

  const handleRemoveCharacter = (name) => {
    setCharacters(characters.filter((c) => c !== name));
  };

  const handleAddTag = (raw) => {
    const clean = cleanTagName(raw);
    if (clean && !tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags([...tags, clean]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tag) => {
    setTags(tags.filter((t) => t !== tag));
  };

  const handleDiscardDraft = () => {
    clearDreamDraft();
    const now = new Date();
    setTitle('');
    setText('');
    setTags([]);
    setCharacters([]);
    setLucidity(1);
    setClarity(3);
    setMood('neutral');
    setDreamType('normal');
    setDateStr(initialDate || toLocalDateInput(now));
    setTimeStr(toLocalTimeInput(now));
    setRestoredDraft(false);
  };

  const handleBackClick = () => {
    if (isRecording && speechRef.current) {
      speechRef.current.stop();
    }

    if (isEditing) {
      if (isDirty) {
        setShowDiscardConfirm(true);
        return;
      }
      onBack({ savedAsDraft: false });
      return;
    }

    // New dream: auto-keep draft if there is content
    if (hasNewContent) {
      saveDreamDraft(currentPayload);
      onBack({ savedAsDraft: true });
    } else {
      clearDreamDraft();
      onBack({ savedAsDraft: false });
    }
  };

  const detectedTags = extractHashtags(text);
  const canSave = Boolean(text.trim() || title.trim());

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    if (!canSave) return;

    if (isRecording && speechRef.current) {
      speechRef.current.stop();
    }

    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '08:00').split(':').map(Number);
    const dreamDate = new Date(y, m - 1, d, hh, mm);
    const timestamp = Math.floor(dreamDate.getTime() / 1000);

    const cleanFinalText = text.replace(/\s*\[.*?\]\s*$/, '').trim();
    const finalTitle = title.trim() || autoGenerateTitle(cleanFinalText);

    const dreamData = {
      id: initialDream?.id,
      title: finalTitle,
      text: cleanFinalText,
      tags: Array.from(new Set([...tags, ...detectedTags].map(cleanTagName).filter(Boolean))),
      characters: Array.from(new Set(characters)),
      lucidity: Number(lucidity),
      clarity: Number(clarity),
      mood,
      dreamType,
      timestamp,
      favorite: initialDream?.favorite || false,
      pinned: initialDream?.pinned || false
    };

    if (!isEditing) {
      clearDreamDraft();
    }

    onSave(dreamData);
    onBack({ savedAsDraft: false });
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Sticky Page Top Bar */}
      <header className="sticky top-0 z-30 w-full bg-canvas border-b border-line">
        <div className="max-w-[480px] mx-auto px-4 h-14 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBackClick}
            className="h-9 pr-2 -ml-1 rounded-lg text-ink inline-flex items-center gap-1.5 text-body font-medium whitespace-nowrap"
          >
            <ArrowLeft className="w-5 h-5 shrink-0" />
            <span>Atrás</span>
          </button>

          <h1 className="text-body font-semibold text-ink whitespace-nowrap">
            {isEditing ? 'Editar sueño' : 'Nuevo sueño'}
          </h1>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSave}
            className="h-9 px-3.5 rounded-lg bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-meta font-semibold whitespace-nowrap transition-colors"
          >
            Guardar
          </button>
        </div>
      </header>

      {/* Full Page Form Content */}
      <main className="flex-1 w-full max-w-[480px] mx-auto px-4 py-4 pb-10">
        {restoredDraft && !isEditing && (
          <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-surface border border-line flex items-center justify-between gap-2">
            <span className="text-meta text-ink-muted whitespace-nowrap">Borrador restaurado</span>
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="text-meta font-medium text-danger-ink whitespace-nowrap"
            >
              Limpiar
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Título */}
          <div className="space-y-1.5">
            <label htmlFor="dream-title" className="block text-meta font-medium text-ink-muted">
              Título (opcional)
            </label>
            <input
              id="dream-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Volando sobre la ciudad"
              className="w-full h-11 bg-surface border border-line focus:border-accent rounded-xl px-3.5 text-body text-ink placeholder:text-ink-subtle outline-none transition-colors"
            />
          </div>

          {/* Relato + Dictado */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="dream-text" className="text-meta font-medium text-ink-muted whitespace-nowrap">
                Relato
              </label>

              <button
                type="button"
                onClick={toggleRecording}
                className={`h-8 px-2.5 rounded-lg border text-meta font-medium inline-flex items-center gap-1.5 whitespace-nowrap transition-colors ${
                  isRecording
                    ? 'bg-danger-bg border-danger-line text-danger-ink'
                    : 'bg-surface border-line text-ink-muted hover:text-ink'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4 shrink-0" /> : <Mic className="w-4 h-4 shrink-0" />}
                <span>{isRecording ? 'Detener' : 'Dictar'}</span>
              </button>
            </div>

            {recordingError && (
              <p className="text-meta text-danger-ink">{recordingError}</p>
            )}

            <textarea
              id="dream-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              placeholder="Describe lo que recuerdas: lugares, personas, sensaciones..."
              className="w-full bg-surface border border-line focus:border-accent rounded-xl p-3.5 text-body text-ink placeholder:text-ink-subtle outline-none transition-colors resize-y"
              required
            />

            {detectedTags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <span className="text-meta text-ink-subtle whitespace-nowrap">Detectadas:</span>
                {detectedTags.map((ht, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md bg-elevated border border-line text-meta text-ink-muted whitespace-nowrap"
                  >
                    {ht}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Fecha y Hora */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="dream-date" className="block text-meta font-medium text-ink-muted">
                Fecha
              </label>
              <input
                id="dream-date"
                type="date"
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full h-11 bg-surface border border-line focus:border-accent rounded-xl px-3 text-meta font-mono text-ink outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="dream-time" className="block text-meta font-medium text-ink-muted">
                Hora
              </label>
              <input
                id="dream-time"
                type="time"
                value={timeStr}
                onChange={(e) => setTimeStr(e.target.value)}
                className="w-full h-11 bg-surface border border-line focus:border-accent rounded-xl px-3 text-meta font-mono text-ink outline-none"
              />
            </div>
          </div>

          {/* Tipo de Sueño */}
          <div className="space-y-2 pt-2 border-t border-line">
            <span className="block text-meta font-medium text-ink-muted">Tipo de sueño</span>
            <div className="flex flex-wrap gap-2">
              {DREAM_TYPES.map((dt) => {
                const active = dreamType === dt.id;
                return (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => {
                      setDreamType(dt.id);
                      if (dt.id === 'lucid' && lucidity < 3) setLucidity(4);
                    }}
                    className={`h-9 px-3 rounded-lg border text-meta font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface border-line text-ink-muted hover:text-ink'
                    }`}
                  >
                    {dt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Emoción */}
          <div className="space-y-2">
            <span className="block text-meta font-medium text-ink-muted">Emoción</span>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => {
                const active = mood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`h-9 px-3 rounded-lg border text-meta font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-accent border-accent text-white'
                        : 'bg-surface border-line text-ink-muted hover:text-ink'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Lucidez y Claridad */}
          <div className="space-y-4 pt-2 border-t border-line">
            {/* Lucidez */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-meta font-medium text-ink-muted whitespace-nowrap">Lucidez</span>
                <span className="text-meta text-ink whitespace-nowrap">
                  {LUCIDITY_LABELS[lucidity - 1]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLucidity(lvl)}
                    className={`h-10 rounded-lg border text-meta font-mono font-semibold transition-colors ${
                      lvl <= lucidity
                        ? 'bg-lucid-bg border-lucid-line text-lucid-ink'
                        : 'bg-surface border-line text-ink-subtle'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Claridad */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-meta font-medium text-ink-muted whitespace-nowrap">Claridad</span>
                <span className="text-meta text-ink whitespace-nowrap">
                  {CLARITY_LABELS[clarity - 1]}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setClarity(c)}
                    className={`h-10 rounded-lg border text-meta font-mono font-semibold transition-colors ${
                      c <= clarity
                        ? 'bg-accent-soft border-accent text-ink'
                        : 'bg-surface border-line text-ink-subtle'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Personas */}
          <div className="space-y-2 pt-2 border-t border-line">
            <label htmlFor="dream-characters" className="block text-meta font-medium text-ink-muted">
              Personas
            </label>
            <div className="flex items-center gap-2">
              <input
                id="dream-characters"
                list="characters-dataset"
                type="text"
                value={characterInput}
                onChange={(e) => setCharacterInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddCharacter(characterInput);
                  }
                }}
                placeholder="Ej. Daniela, Carlos"
                className="flex-1 h-11 bg-surface border border-line focus:border-accent rounded-xl px-3.5 text-body text-ink placeholder:text-ink-subtle outline-none"
              />
              <datalist id="characters-dataset">
                {availableCharacters.map((char) => (
                  <option key={char} value={char} />
                ))}
              </datalist>
              <button
                type="button"
                onClick={() => handleAddCharacter(characterInput)}
                aria-label="Añadir persona"
                className="h-11 px-3.5 rounded-xl bg-elevated border border-line text-meta font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir</span>
              </button>
            </div>

            {characters.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {characters.map((char) => (
                  <span
                    key={char}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-accent-soft border border-line-strong text-meta text-ink whitespace-nowrap"
                  >
                    <User className="w-3.5 h-3.5 text-accent shrink-0" />
                    <span>{char}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveCharacter(char)}
                      aria-label={`Quitar ${char}`}
                      className="p-0.5 text-ink-muted hover:text-danger-ink"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Etiquetas */}
          <div className="space-y-2">
            <label htmlFor="dream-tags" className="block text-meta font-medium text-ink-muted">
              Etiquetas y lugares
            </label>
            <div className="flex items-center gap-2">
              <input
                id="dream-tags"
                list="tags-dataset"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ',') {
                    e.preventDefault();
                    handleAddTag(tagInput);
                  }
                }}
                placeholder="Ej. Casa, Escuela, Volar"
                className="flex-1 h-11 bg-surface border border-line focus:border-accent rounded-xl px-3.5 text-body text-ink placeholder:text-ink-subtle outline-none"
              />
              <datalist id="tags-dataset">
                {availableTags.map((t) => (
                  <option key={t} value={cleanTagName(t)} />
                ))}
              </datalist>
              <button
                type="button"
                onClick={() => handleAddTag(tagInput)}
                aria-label="Añadir etiqueta"
                className="h-11 px-3.5 rounded-xl bg-elevated border border-line text-meta font-medium text-ink inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Añadir</span>
              </button>
            </div>

            {tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                {tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1.5 pl-2.5 pr-1.5 py-1 rounded-lg bg-elevated border border-line text-meta text-ink whitespace-nowrap"
                  >
                    <span>{cleanTagName(t)}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      aria-label={`Quitar ${t}`}
                      className="p-0.5 text-ink-muted hover:text-danger-ink"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Primary Save Button at bottom */}
          <div className="pt-3">
            <button
              type="submit"
              disabled={!canSave}
              className="w-full h-12 rounded-xl bg-accent hover:bg-accent-hover disabled:opacity-40 text-white text-body font-semibold transition-colors"
            >
              {isEditing ? 'Guardar cambios' : 'Guardar sueño'}
            </button>
          </div>
        </form>
      </main>

      {/* Discard Changes Confirmation Dialog (Edit Mode Only) */}
      {showDiscardConfirm && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
        >
          <div className="w-full max-w-[440px] bg-surface border border-line-strong rounded-2xl p-5 space-y-4">
            <div className="space-y-1">
              <h2 className="text-body font-semibold text-ink">¿Descartar cambios?</h2>
              <p className="text-meta text-ink-muted">
                Los cambios que realizaste en este sueño no se guardarán.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(false)}
                className="h-11 rounded-xl bg-elevated border border-line text-meta font-semibold text-ink whitespace-nowrap"
              >
                Seguir editando
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDiscardConfirm(false);
                  onBack({ savedAsDraft: false });
                }}
                className="h-11 rounded-xl bg-danger-bg border border-danger-line text-meta font-semibold text-danger-ink whitespace-nowrap"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
