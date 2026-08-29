import React, { useState } from 'react';
import { X, ShieldCheck, Sparkles, Hand, Eye, Clock, ArrowUpCircle, RefreshCw } from 'lucide-react';

const REALITY_TESTS = [
  {
    id: 'hands',
    title: 'Test de las Manos',
    icon: Hand,
    question: '¿Cuántos dedos tienes en cada mano?',
    desc: 'Mírate las palmas de las manos. En un sueño, a menudo verás 6 o más dedos, dedos deformes o transparentes.',
    action: 'Simular prueba'
  },
  {
    id: 'text',
    title: 'Test de Lectura',
    icon: Eye,
    question: '¿El texto cambia al mirarlo dos veces?',
    desc: 'Lee una palabra o cartel, mira hacia otro lado y vuelve a leerlo. En los sueños el texto casi siempre muta o se desvanece.',
    action: 'Probar texto cambiante'
  },
  {
    id: 'nose',
    title: 'Test de la Nariz',
    icon: ShieldCheck,
    question: '¿Puedes respirar con la nariz tapada?',
    desc: 'Tápate la nariz con los dedos y cierra la boca intentando inhalar. Si aún puedes respirar aire fresco, ¡estás soñando!',
    action: 'Explicación fisiológica'
  },
  {
    id: 'gravity',
    title: 'Test del Salto / Gravedad',
    icon: ArrowUpCircle,
    question: '¿Flotas al dar un pequeño salto?',
    desc: 'Da un leve salto consciente. En los sueños la gravedad es inconsistente y flotarás más tiempo de lo normal.',
    action: 'Ver técnica'
  }
];

export function RealityCheckModal({ isOpen, onClose }) {
  const [activeTest, setActiveTest] = useState(null);
  const [textGlitchIndex, setTextGlitchIndex] = useState(0);

  if (!isOpen) return null;

  const glitchTexts = [
    'ESTÁS DESPIERTO',
    '¿SEGURO QUE ESTÁS DESPIERTO?',
    'ESTÁS EN UN SUEÑO',
    'HAY 6 DEDOS EN TU MANO',
    'EL TIEMPO NO EXISTE AQUÍ'
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <div className="glass-modal rounded-3xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-violet-900/40 bg-night-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-500/20 border border-teal-500/30 flex items-center justify-center text-teal-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-semibold text-lg text-slate-100">Pruebas de Realidad (Reality Checks)</h2>
              <p className="text-xs text-slate-400">
                Hábitos diurnos para activar la lucidez y el control dentro de los sueños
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

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          
          {/* Interactive Glitch simulator box */}
          <div className="glass-card rounded-2xl p-5 border-teal-500/30 bg-teal-950/20 text-center space-y-3">
            <span className="text-[11px] uppercase font-bold tracking-widest text-teal-300">
              Simulador de Test Onírico
            </span>
            <div className="p-4 rounded-xl bg-night-950 border border-teal-500/40 min-h-[60px] flex items-center justify-center">
              <span className="font-mono font-extrabold text-base sm:text-lg text-teal-200 tracking-wider">
                {glitchTexts[textGlitchIndex]}
              </span>
            </div>
            <button
              onClick={() => setTextGlitchIndex((prev) => (prev + 1) % glitchTexts.length)}
              className="px-4 py-2 rounded-xl bg-teal-600/30 hover:bg-teal-600/50 border border-teal-500/50 text-teal-200 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Mirar de nuevo (Provocar mutación onírica)</span>
            </button>
          </div>

          {/* Reality Tests Grid */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              Las 4 Pruebas Fundamentales
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {REALITY_TESTS.map((test) => {
                const Icon = test.icon;
                return (
                  <div
                    key={test.id}
                    className="p-4 rounded-2xl bg-night-900/60 border border-violet-900/30 space-y-2 hover:border-violet-700/50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-violet-600/20 text-violet-300">
                        <Icon className="w-4 h-4" />
                      </div>
                      <h4 className="font-bold text-sm text-slate-100">{test.title}</h4>
                    </div>
                    <p className="text-xs font-medium text-teal-300">{test.question}</p>
                    <p className="text-xs text-slate-400 leading-relaxed">{test.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick tips */}
          <div className="p-4 rounded-2xl bg-violet-950/30 border border-violet-800/40 space-y-2 text-xs text-slate-300">
            <div className="flex items-center gap-2 font-bold text-violet-300">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span>Regla de Oro para la Lucidez</span>
            </div>
            <p className="leading-relaxed">
              Hazte la pregunta <em>"¿Estoy soñando ahora mismo?"</em> cada vez que veas un patrón recurrente (por ejemplo, cuando veas a alguien de la escuela, entres a un vehículo o notes algo inusual). Con la práctica en vigilia, el hábito se trasladará automáticamente a tus sueños.
            </p>
          </div>

        </div>

      </div>
    </div>
  );
}
