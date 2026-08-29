import React, { useState, useEffect, useRef } from 'react';
import { X, Mic, MicOff, Sparkles, Star, Tag, Calendar, Clock, Smile, AlertTriangle, Check, Compass, Ghost } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DreamSpeechRecognition } from '../services/speech';
import { extractHashtags, autoGenerateTitle } from '../services/db';
import { getMoonPhase } from '../services/moon';

const MOODS = [
  { id: 'euphoric', emoji: '😄', label: 'Eufórico' },
  { id: 'peaceful', emoji: '😌', label: 'Pacífico' },
  { id: 'neutral', emoji: '😐', label: 'Neutral' },
  { id: 'fearful', emoji: '😨', label: 'Miedo' },
  { id: 'sad', emoji: '😢', label: 'Triste' },
  { id: 'frustrated', emoji: '😡', label: 'Enojado' },
  { id: 'confused', emoji: '🌀', label: 'Confuso' },
  { id: 'mystical', emoji: '✨', label: 'Místico' }
];

const DREAM_TYPES = [
  { id: 'normal', label: 'Normal', icon: '🌙' },
  { id: 'lucid', label: 'Lúcido', icon: '✨' },
  { id: 'nightmare', label: 'Pesadilla', icon: '💀' },
  { id: 'recurring', label: 'Recurrente', icon: '🔄' },
  { id: 'astral', label: 'Viaje Astral', icon: '🌌' },
  { id: 'false_awakening', label: 'Falso Despertar', icon: '👁️' },
  { id: 'sleep_paralysis', label: 'Parálisis', icon: '⚡' },
  { id: 'premonitory', label: 'Premonitorio', icon: '🔮' }
];

const LUCIDITY_LEVELS = [
  { level: 1, title: 'Inconsciente', desc: 'No sabía que estaba soñando' },
  { level: 2, title: 'Sospecha leve', desc: 'Noté cosas raras pero seguí dormido' },
  { level: 3, title: 'Consciente sin control', desc: 'Supe que soñaba pero no pude alterar nada' },
  { level: 4, title: 'Control parcial', desc: 'Pude volar, decidir acciones o cambiar detalles' },
  { level: 5, title: 'Control total', desc: 'Control omnipotente del entorno y realidad' }
];

export function DreamEditorModal({
  isOpen,
  onClose,
  onSave,
  initialDream = null,
  initialDate = null,
  availableTags = []
}) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [lucidity, setLucidity] = useState(1);
  const [clarity, setClarity] = useState(3);
  const [mood, setMood] = useState('neutral');
  const [dreamType, setDreamType] = useState('normal');
  const [dateStr, setDateStr] = useState('');
  const [timeStr, setTimeStr] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [recordingError, setRecordingError] = useState('');

  const speechRef = useRef(null);

  // Inicializar valores al abrir
  useEffect(() => {
    if (isOpen) {
      if (initialDream) {
        setTitle(initialDream.title || '');
        setText(initialDream.text || '');
        setTags(initialDream.tags || []);
        setLucidity(initialDream.lucidity || 1);
        setClarity(initialDream.clarity || 3);
        setMood(initialDream.mood || 'neutral');
        setDreamType(initialDream.dreamType || 'normal');

        const d = new Date(initialDream.timestamp * 1000);
        setDateStr(d.toISOString().split('T')[0]);
        setTimeStr(d.toTimeString().substring(0, 5));
      } else {
        // Nuevo sueño
        const now = new Date();
        setTitle('');
        setText('');
        setTags([]);
        setLucidity(1);
        setClarity(3);
        setMood('neutral');
        setDreamType('normal');
        setDateStr(initialDate || now.toISOString().split('T')[0]);
        setTimeStr(now.toTimeString().substring(0, 5));
      }

      // Preparar Speech Recognition
      speechRef.current = new DreamSpeechRecognition(
        (finalTranscript, interimTranscript) => {
          if (finalTranscript) {
            setText(prev => (prev ? prev + ' ' + finalTranscript : finalTranscript));
          }
        },
        (listening, error) => {
          setIsRecording(listening);
          if (error) {
            setRecordingError('Micrófono no disponible o permiso denegado');
            setTimeout(() => setRecordingError(''), 4000);
          }
        }
      );
    } else {
      if (speechRef.current) {
        speechRef.current.stop();
      }
    }
  }, [isOpen, initialDream]);

  if (!isOpen) return null;

  const toggleRecording = () => {
    if (speechRef.current) {
      speechRef.current.toggle();
    }
  };

  const handleAddTag = (tagToAdd) => {
    const clean = tagToAdd.trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      setTags([...tags, clean]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleKeyDownTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      handleAddTag(tagInput);
    }
  };

  const detectedHashtags = extractHashtags(text);
  const calculatedMoon = dateStr ? getMoonPhase(new Date(`${dateStr}T${timeStr || '08:00'}`)) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() && !title.trim()) return;

    const [y, m, d] = dateStr.split('-').map(Number);
    const [hh, mm] = (timeStr || '08:00').split(':').map(Number);
    const dreamDate = new Date(y, m - 1, d, hh, mm);
    const timestamp = Math.floor(dreamDate.getTime() / 1000);

    const finalTitle = title.trim() || autoGenerateTitle(text);

    const dreamData = {
      id: initialDream?.id,
      title: finalTitle,
      text: text.trim(),
      tags: Array.from(new Set([...tags, ...detectedHashtags])),
      lucidity: Number(lucidity),
      clarity: Number(clarity),
      mood,
      dreamType,
      timestamp,
      moonPhase: calculatedMoon,
      favorite: initialDream?.favorite || false,
      pinned: initialDream?.pinned || false
    };

    if (dreamType === 'lucid' || lucidity >= 4) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      } catch (err) {
        // Confetti opcional
      }
    }

    onSave(dreamData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-3xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-100">
                {initialDream ? 'Editar Sueño' : 'Registrar Sueño'}
              </h2>
              <p className="text-xs text-slate-400">
                {calculatedMoon ? `${calculatedMoon.icon} ${calculatedMoon.name}` : 'Captura cada detalle antes de que se desvanezca'}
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

        {/* Scrollable Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Title Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Título del Sueño <span className="text-slate-500 font-normal">(Opcional, se autogenera si se deja vacío)</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Volando sobre la secundaria, Encuentro en el tejado..."
              className="w-full bg-night-900/80 border border-violet-900/50 focus:border-violet-500 rounded-xl px-4 py-2.5 text-slate-100 text-sm placeholder:text-slate-500 outline-none transition-colors"
            />
          </div>

          {/* Dream Description & Dictation Area */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                Relato del Sueño <span className="text-violet-400">*</span>
              </label>
              
              {/* Voice Dictation Button */}
              <button
                type="button"
                onClick={toggleRecording}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  isRecording
                    ? 'bg-rose-600 text-white animate-pulse shadow-lg shadow-rose-600/50 glow-recording'
                    : 'bg-violet-950/80 hover:bg-violet-900 text-violet-300 border border-violet-700/50'
                }`}
              >
                {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 text-violet-400" />}
                <span>{isRecording ? 'Escuchando... (Click para parar)' : 'Dictar por voz'}</span>
              </button>
            </div>

            {recordingError && (
              <p className="text-xs text-rose-400 mb-2">{recordingError}</p>
            )}

            <div className="relative">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={7}
                placeholder="Escribe todo lo que recuerdes: personajes, lugares, emociones, colores, sensaciones... Puedes escribir hashtags como #Lúcido #Volar #Daniela directamente en el texto."
                className="w-full bg-night-900/80 border border-violet-900/50 focus:border-violet-500 rounded-2xl p-4 text-slate-100 text-sm placeholder:text-slate-500 leading-relaxed outline-none transition-colors resize-y"
                required
              />
            </div>

            {/* Detected Hashtags from text */}
            {detectedHashtags.length > 0 && (
              <div className="flex items-center gap-1.5 mt-2 flex-wrap text-xs">
                <span className="text-slate-400">Hashtags detectados:</span>
                {detectedHashtags.map((ht, i) => (
                  <span key={i} className="px-2 py-0.5 rounded-md bg-indigo-950/80 text-indigo-300 border border-indigo-700/40">
                    #{ht}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Dream Category / Type & Mood Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Dream Type */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Tipo de Sueño
              </label>
              <div className="grid grid-cols-2 gap-2">
                {DREAM_TYPES.map((dt) => (
                  <button
                    key={dt.id}
                    type="button"
                    onClick={() => {
                      setDreamType(dt.id);
                      if (dt.id === 'lucid' && lucidity < 3) setLucidity(4);
                    }}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                      dreamType === dt.id
                        ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-700/30'
                        : 'bg-night-900/70 text-slate-300 border-slate-800 hover:border-violet-800/60 hover:bg-slate-800/50'
                    }`}
                  >
                    <span>{dt.icon}</span>
                    <span>{dt.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Mood Picker */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Emoción Predominante
              </label>
              <div className="grid grid-cols-2 gap-2">
                {MOODS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setMood(m.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-all ${
                      mood === m.id
                        ? 'bg-violet-600 text-white border-violet-400 shadow-md shadow-violet-700/30'
                        : 'bg-night-900/70 text-slate-300 border-slate-800 hover:border-violet-800/60 hover:bg-slate-800/50'
                    }`}
                  >
                    <span className="text-base">{m.emoji}</span>
                    <span>{m.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Lucidity & Clarity Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-2xl bg-night-900/50 border border-violet-900/40">
            
            {/* Lucidity level selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Star className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />
                  Nivel de Lucidez ({lucidity}/5)
                </span>
                <span className="text-xs text-cyan-300 font-medium">
                  {LUCIDITY_LEVELS[lucidity - 1]?.title}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLucidity(lvl)}
                    className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                      lvl <= lucidity
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/60 shadow-sm shadow-cyan-500/20'
                        : 'bg-night-800/80 text-slate-500 border-slate-800'
                    }`}
                  >
                    {lvl}★
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                {LUCIDITY_LEVELS[lucidity - 1]?.desc}
              </p>
            </div>

            {/* Clarity / Vividness selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Claridad / Viveza ({clarity}/5)
                </span>
                <span className="text-xs text-violet-300 font-medium">
                  {clarity === 1 ? 'Borroso' : clarity === 2 ? 'Fragmentado' : clarity === 3 ? 'Normal' : clarity === 4 ? 'Nítido' : 'Hiperrealista'}
                </span>
              </div>
              <div className="flex items-center gap-2 mb-2">
                {[1, 2, 3, 4, 5].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setClarity(c)}
                    className={`flex-1 py-1.5 rounded-lg border text-xs font-bold transition-all ${
                      c <= clarity
                        ? 'bg-violet-500/20 text-violet-300 border-violet-400/60'
                        : 'bg-night-800/80 text-slate-500 border-slate-800'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <p className="text-[11px] text-slate-400">
                ¿Qué tan vívidos eran los colores, texturas y sonidos?
              </p>
            </div>
          </div>

          {/* Tags & Categories */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Etiquetas y Personajes
            </label>
            <div className="flex items-center gap-2 mb-2.5">
              <div className="relative flex-1">
                <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleKeyDownTag}
                  placeholder="Escribe etiqueta (ej. Vanessa, Escuela, Volar) y pulsa Enter"
                  className="w-full bg-night-900/80 border border-violet-900/50 focus:border-violet-500 rounded-xl pl-9 pr-4 py-2 text-slate-100 text-xs placeholder:text-slate-500 outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleAddTag(tagInput)}
                className="px-4 py-2 rounded-xl bg-violet-800/50 hover:bg-violet-700/60 text-violet-200 border border-violet-600/40 text-xs font-semibold"
              >
                Añadir
              </button>
            </div>

            {/* Current Selected Tags */}
            {tags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap mb-2.5">
                {tags.map((t, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-violet-900/50 text-violet-200 border border-violet-700/50 text-xs font-medium"
                  >
                    #{t}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(t)}
                      className="hover:text-rose-400 ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Popular existing tags quick picker */}
            {availableTags.length > 0 && (
              <div className="flex items-center gap-1.5 flex-wrap text-xs">
                <span className="text-slate-500 text-[11px]">Sugerencias:</span>
                {availableTags.slice(0, 10).map((sug, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleAddTag(sug)}
                    className="px-2 py-0.5 rounded bg-night-850 hover:bg-night-800 text-slate-400 hover:text-slate-200 border border-slate-800 text-[11px]"
                  >
                    +{sug}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date & Time Picker */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Fecha del Sueño
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  value={dateStr}
                  onChange={(e) => setDateStr(e.target.value)}
                  className="w-full bg-night-900/80 border border-violet-900/50 focus:border-violet-500 rounded-xl pl-10 pr-4 py-2 text-slate-100 text-xs outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                Hora de Despertar
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="time"
                  value={timeStr}
                  onChange={(e) => setTimeStr(e.target.value)}
                  className="w-full bg-night-900/80 border border-violet-900/50 focus:border-violet-500 rounded-xl pl-10 pr-4 py-2 text-slate-100 text-xs outline-none"
                />
              </div>
            </div>
          </div>

        </form>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-violet-900/40 bg-night-900/70">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-slate-400 hover:text-slate-200 text-xs font-medium hover:bg-white/5 transition-colors"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-sky-500 hover:from-violet-500 hover:to-sky-400 text-white text-xs font-bold shadow-lg shadow-violet-800/40 active:scale-95 transition-all"
          >
            <Check className="w-4 h-4" />
            <span>{initialDream ? 'Guardar Cambios' : 'Guardar Sueño'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
