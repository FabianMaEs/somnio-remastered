import React, { useState, useEffect } from 'react';
import { X, Volume2, Play, Square, Moon, CloudRain, Radio, Sparkles, Clock, VolumeX, Sliders, Power } from 'lucide-react';
import { dreamAudio } from '../services/audio';

const SOUNDS = [
  {
    id: 'binaural_theta',
    name: 'Ondas Binaurales Theta (432Hz / 6Hz)',
    desc: 'Inducción de sueños lúcidos y relajación neuronal profunda',
    icon: Sparkles,
    color: 'from-cyan-500 to-indigo-600'
  },
  {
    id: 'rain',
    name: 'Lluvia Nocturna Suave',
    desc: 'Gotas de lluvia sintetizadas para aislar el ruido ambiente',
    icon: CloudRain,
    color: 'from-blue-500 to-cyan-600'
  },
  {
    id: 'pink_noise',
    name: 'Ruido Rosa Envolvente',
    desc: 'Espectro 1/f equilibrado que optimiza la memoria onírica',
    icon: Radio,
    color: 'from-pink-500 to-purple-600'
  },
  {
    id: 'cosmic_drift',
    name: 'Cosmic Drift Drone',
    desc: 'Armónicos lentos y tonos cósmicos para facilitar la transición',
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

export function AmbientSoundModal({ isOpen, onClose }) {
  const [audioState, setAudioState] = useState(() => ({
    isPlaying: false,
    activeChannels: [],
    channels: {
      binaural_theta: { isPlaying: false, volume: 0.5 },
      rain: { isPlaying: false, volume: 0.5 },
      pink_noise: { isPlaying: false, volume: 0.5 },
      cosmic_drift: { isPlaying: false, volume: 0.5 }
    },
    masterVolume: 1.0,
    remainingSeconds: 0,
    timerMinutes: 30
  }));

  useEffect(() => {
    const unsubscribe = dreamAudio.subscribe((state) => {
      setAudioState(state);
    });
    return unsubscribe;
  }, []);

  if (!isOpen) return null;

  const handleToggleChannel = (soundId) => {
    dreamAudio.toggleChannel(soundId);
  };

  const handleChannelVolume = (soundId, val) => {
    dreamAudio.setChannelVolume(soundId, val);
  };

  const handleMasterVolume = (val) => {
    dreamAudio.setMasterVolume(val);
  };

  const handleTimerChange = (minutes) => {
    dreamAudio.setTimer(minutes);
  };

  const formatCountdown = (secs) => {
    if (!secs || secs <= 0) return 'Continuo';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const activeCount = audioState.activeChannels.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-300 shrink-0 aspect-square">
              <Sliders className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-semibold text-base sm:text-lg text-slate-100">Mezclador de Audio Onírico</h2>
                {activeCount > 0 && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 animate-pulse">
                    {activeCount} {activeCount === 1 ? 'canal activo' : 'canales activos'}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">
                Mezcla múltiples canales procedurales en simultáneo y ajusta cada volumen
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
        <div className="p-4 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          
          {/* Master Controls Header */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-night-900/80 border border-violet-900/40 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            
            {/* Master Volume */}
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-300 mb-1">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-violet-400" />
                  Volumen General ({Math.round(audioState.masterVolume * 100)}%)
                </span>
                {audioState.masterVolume === 0 && <span className="text-rose-400 text-[10px]">Mute</span>}
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={audioState.masterVolume}
                onChange={(e) => handleMasterVolume(parseFloat(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>

            {/* Timer countdown badge */}
            <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-cyan-300 bg-night-950 px-2.5 py-1.5 rounded-xl border border-cyan-900/50">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{audioState.remainingSeconds > 0 ? formatCountdown(audioState.remainingSeconds) : 'Continuo'}</span>
              </div>

              {activeCount > 0 && (
                <button
                  onClick={() => dreamAudio.stopAll()}
                  className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-600/50 text-rose-200 text-xs font-semibold inline-flex items-center gap-1 transition-colors"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>Apagar Todo</span>
                </button>
              )}
            </div>

          </div>

          {/* Multichannel Audio Strips */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              Canales de Audio Independientes
            </h3>

            {SOUNDS.map((snd) => {
              const Icon = snd.icon;
              const ch = audioState.channels[snd.id] || { isPlaying: false, volume: 0.5 };
              const isChPlaying = ch.isPlaying;

              return (
                <div
                  key={snd.id}
                  className={`p-3.5 sm:p-4 rounded-2xl border transition-all ${
                    isChPlaying
                      ? 'bg-violet-950/50 border-violet-500/60 shadow-lg shadow-violet-950/40'
                      : 'bg-night-900/60 border-slate-800/80 hover:border-violet-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-2.5">
                    {/* Sound Info */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-9 h-9 rounded-xl bg-gradient-to-tr ${snd.color} flex items-center justify-center text-white shrink-0 aspect-square`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-100 truncate">{snd.name}</h4>
                          {isChPlaying && (
                            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate">{snd.desc}</p>
                      </div>
                    </div>

                    {/* Toggle Channel Power Button */}
                    <button
                      type="button"
                      onClick={() => handleToggleChannel(snd.id)}
                      className={`w-9 h-9 min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center shrink-0 aspect-square transition-all ${
                        isChPlaying
                          ? 'bg-violet-600 hover:bg-rose-600 text-white shadow-md shadow-violet-700/40'
                          : 'bg-night-800 hover:bg-violet-600 text-slate-400 hover:text-white border border-slate-700'
                      }`}
                      title={isChPlaying ? 'Pausar este canal' : 'Activar este canal'}
                    >
                      <Power className="w-4 h-4 shrink-0" />
                    </button>
                  </div>

                  {/* Channel Volume Slider (starts at 50% / 0.5) */}
                  <div className="flex items-center gap-3 pt-1 border-t border-slate-800/50">
                    <span className="text-[11px] text-slate-400 font-medium w-16 shrink-0">
                      Vol: {Math.round(ch.volume * 100)}%
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={ch.volume}
                      onChange={(e) => handleChannelVolume(snd.id, parseFloat(e.target.value))}
                      className="w-full accent-violet-400 cursor-pointer"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Sleep Timer Preset Selector */}
          <div className="p-4 rounded-2xl bg-night-900/50 border border-violet-900/30 space-y-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-indigo-400" />
              Temporizador de Apagado Automático
            </span>
            <div className="grid grid-cols-5 gap-1.5">
              {TIMERS.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => handleTimerChange(t.value)}
                  className={`py-1.5 rounded-lg border text-xs font-semibold transition-all ${
                    audioState.timerMinutes === t.value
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

      </div>
    </div>
  );
}
