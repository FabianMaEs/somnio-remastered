import React, { useState, useEffect } from 'react';
import { X, Volume2, Play, Square, Moon, CloudRain, Radio, Sparkles, Clock, VolumeX } from 'lucide-react';
import { dreamAudio } from '../services/audio';

const SOUNDS = [
  {
    id: 'binaural_theta',
    name: 'Ondas Binaurales Theta (432Hz / 6Hz)',
    desc: 'Inducción de sueños lúcidos, relajación neuronal y meditación onírica',
    icon: Sparkles,
    color: 'from-cyan-500 to-indigo-600'
  },
  {
    id: 'rain',
    name: 'Lluvia Nocturna Suave',
    desc: 'Gotas sintetizadas para aislar el ruido exterior y calmar la mente',
    icon: CloudRain,
    color: 'from-blue-500 to-cyan-600'
  },
  {
    id: 'pink_noise',
    name: 'Ruido Rosa Envolvente',
    desc: 'Espectro equilibrado 1/f que favorece la memoria del sueño profundo',
    icon: Radio,
    color: 'from-pink-500 to-purple-600'
  },
  {
    id: 'cosmic_drift',
    name: 'Cosmic Drift Drone',
    desc: 'Armónicos lentos y tonos hipnóticos para inducir el descanso',
    icon: Moon,
    color: 'from-violet-600 to-slate-700'
  }
];

const TIMERS = [
  { label: '15 min', value: 15 },
  { label: '30 min', value: 30 },
  { label: '45 min', value: 45 },
  { label: '60 min', value: 60 },
  { label: 'Continuo', value: 0 }
];

export function AmbientSoundModal({ isOpen, onClose, isPlaying, setIsPlaying }) {
  const [selectedSound, setSelectedSound] = useState(dreamAudio.currentTrack || 'binaural_theta');
  const [selectedTimer, setSelectedTimer] = useState(30);
  const [volume, setVolume] = useState(dreamAudio.volume || 0.5);
  const [remainingSeconds, setRemainingSeconds] = useState(dreamAudio.remainingSeconds);

  useEffect(() => {
    const unsubscribe = dreamAudio.subscribe((state) => {
      setIsPlaying(state.isPlaying);
      setRemainingSeconds(state.remainingSeconds);
      if (state.currentTrack) setSelectedSound(state.currentTrack);
      setVolume(state.volume);
    });
    return unsubscribe;
  }, [setIsPlaying]);

  if (!isOpen) return null;

  const handleTogglePlay = (soundId) => {
    if (isPlaying && dreamAudio.currentTrack === soundId) {
      dreamAudio.stop();
      setIsPlaying(false);
    } else {
      setSelectedSound(soundId);
      dreamAudio.setVolume(volume);
      dreamAudio.play(soundId, selectedTimer);
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    dreamAudio.stop();
    setIsPlaying(false);
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    dreamAudio.setVolume(val);
  };

  const formatCountdown = (secs) => {
    if (!secs || secs <= 0) return 'Continuo';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300 shrink-0 aspect-square">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-base sm:text-lg text-slate-100">Sintetizador Onírico</h2>
              <p className="text-[11px] text-slate-400">
                Generación procedural nativa con Web Audio API
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-4 sm:p-6 space-y-4">
          
          {/* Active Status Badge if Playing */}
          {isPlaying && (
            <div className="p-3 rounded-2xl bg-violet-950/70 border border-violet-500/40 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-xs font-bold text-violet-200">Reproduciendo audio</span>
              </div>
              <div className="flex items-center gap-1 text-xs font-mono font-bold text-cyan-300 bg-night-950/80 px-2 py-0.5 rounded-lg border border-cyan-900/40">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{remainingSeconds > 0 ? `Apagado en: ${formatCountdown(remainingSeconds)}` : 'Modo continuo'}</span>
              </div>
            </div>
          )}

          {/* Sound Cards Selection */}
          <div className="space-y-2.5">
            {SOUNDS.map((snd) => {
              const Icon = snd.icon;
              const isThisPlaying = isPlaying && dreamAudio.currentTrack === snd.id;

              return (
                <div
                  key={snd.id}
                  onClick={() => handleTogglePlay(snd.id)}
                  className={`p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isThisPlaying
                      ? 'bg-violet-950/70 border-violet-400/80 shadow-lg shadow-violet-900/30'
                      : 'bg-night-900/60 border-slate-800/80 hover:border-violet-800/60 hover:bg-slate-800/40'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${snd.color} flex items-center justify-center text-white shrink-0 aspect-square`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate">{snd.name}</h4>
                      <p className="text-[11px] text-slate-400 truncate">{snd.desc}</p>
                    </div>
                  </div>

                  {/* Play / Stop Button with strict aspect-square & shrink-0 */}
                  <button
                    type="button"
                    className={`w-9 h-9 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center shrink-0 aspect-square transition-all ${
                      isThisPlaying
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-night-800 text-slate-300 hover:bg-violet-600 hover:text-white'
                    }`}
                  >
                    {isThisPlaying ? <Square className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0 ml-0.5" />}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Controls: Volume & Timer */}
          <div className="p-4 rounded-2xl bg-night-900/50 border border-violet-900/30 space-y-4">
            
            {/* Volume */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1.5">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-violet-400" />
                  Volumen ({Math.round(volume * 100)}%)
                </span>
                {volume === 0 && <span className="text-rose-400 text-[11px]">Silenciado</span>}
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={volume}
                onChange={handleVolumeChange}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>

            {/* Timer */}
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-2">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  Temporizador de Apagado
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {TIMERS.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => {
                      setSelectedTimer(t.value);
                      if (isPlaying && dreamAudio.currentTrack) {
                        dreamAudio.play(dreamAudio.currentTrack, t.value);
                      }
                    }}
                    className={`py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                      selectedTimer === t.value
                        ? 'bg-violet-600 text-white border-violet-400 shadow-sm'
                        : 'bg-night-850 text-slate-400 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

          </div>

          {/* Bottom Stop Button */}
          {isPlaying && (
            <button
              onClick={handleStop}
              className="w-full py-2.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-600/50 text-rose-200 text-xs font-bold transition-colors flex items-center justify-center gap-2"
            >
              <Square className="w-4 h-4 shrink-0" />
              <span>Detener Reproducción</span>
            </button>
          )}

        </div>

      </div>
    </div>
  );
}
