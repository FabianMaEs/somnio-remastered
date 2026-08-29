import React, { useState, useEffect } from 'react';
import { Volume2, Clock, Square, Sparkles } from 'lucide-react';
import { dreamAudio } from '../services/audio';

const TRACK_NAMES = {
  binaural_theta: 'Ondas Theta (432Hz)',
  rain: 'Lluvia Nocturna',
  pink_noise: 'Ruido Rosa',
  cosmic_drift: 'Cosmic Drone'
};

export function FloatingAudioWidget({ isPlaying, onOpenModal }) {
  const [remainingSecs, setRemainingSecs] = useState(dreamAudio.remainingSeconds);
  const [track, setTrack] = useState(dreamAudio.currentTrack);

  useEffect(() => {
    const unsubscribe = dreamAudio.subscribe((state) => {
      setRemainingSecs(state.remainingSeconds);
      setTrack(state.currentTrack);
    });
    return unsubscribe;
  }, []);

  if (!isPlaying) return null;

  const formatCountdown = (secs) => {
    if (!secs || secs <= 0) return 'Continuo';
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const trackTitle = TRACK_NAMES[track] || 'Audio Onírico';

  return (
    <aside aria-label="Reproductor de audio onírico" className="fixed bottom-16 md:bottom-6 right-4 sm:right-6 z-40 animate-in fade-in slide-in-from-bottom-3 duration-300">
      <div className="glass-panel rounded-2xl p-2.5 sm:px-4 sm:py-2.5 border border-violet-500/50 shadow-2xl shadow-violet-950/80 flex items-center gap-3 bg-night-950/95">
        
        {/* Equalizer animation & Sound trigger */}
        <button
          onClick={onOpenModal}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="w-8 h-8 rounded-xl bg-violet-600/30 border border-violet-500/40 flex items-center justify-center text-violet-300 shrink-0 aspect-square">
            <Volume2 className="w-4 h-4 text-violet-300 animate-pulse shrink-0" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-slate-100 group-hover:text-violet-300 transition-colors">
                {trackTitle}
              </span>
            </div>

            {/* Countdown badge */}
            <div className="flex items-center gap-1 text-[11px] font-mono text-cyan-300">
              <Clock className="w-3 h-3 text-cyan-400 shrink-0" />
              <span>{remainingSecs > 0 ? `Apagado en ${formatCountdown(remainingSecs)}` : 'Modo continuo'}</span>
            </div>
          </div>
        </button>

        {/* Quick Stop Button */}
        <button
          onClick={() => dreamAudio.stop()}
          title="Detener audio"
          className="w-7 h-7 rounded-lg bg-rose-600/30 hover:bg-rose-600 border border-rose-500/50 text-rose-200 hover:text-white flex items-center justify-center shrink-0 aspect-square transition-all ml-1"
        >
          <Square className="w-3.5 h-3.5 shrink-0" />
        </button>

      </div>
    </aside>
  );
}
