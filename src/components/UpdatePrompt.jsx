import React, { useState, useEffect } from 'react';
import { RefreshCw, X } from 'lucide-react';

export function UpdatePrompt() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    let refreshing = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    });

    navigator.serviceWorker.ready.then((registration) => {
      if (registration.waiting) {
        setWaitingWorker(registration.waiting);
        setShowPrompt(true);
      }

      registration.addEventListener('updatefound', () => {
        const newWorker = registration.installing;
        if (!newWorker) return;

        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            setWaitingWorker(newWorker);
            setShowPrompt(true);
          }
        });
      });

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          registration.update().catch(() => {});
        }
      });
    });
  }, []);

  const handleUpdate = () => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      setShowPrompt(false);
    }
  };

  if (!showPrompt) return null;

  return (
    <aside
      aria-label="Notificación de actualización"
      className="fixed top-3 left-0 right-0 z-50 px-4 max-w-[480px] mx-auto"
    >
      <div className="bg-surface border border-accent rounded-xl p-3 flex items-center justify-between gap-2">
        <span className="text-meta font-medium text-ink whitespace-nowrap">
          Nueva versión disponible
        </span>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleUpdate}
            className="h-8 px-2.5 rounded-lg bg-accent text-white text-meta font-semibold inline-flex items-center gap-1 whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Actualizar</span>
          </button>
          <button
            type="button"
            onClick={() => setShowPrompt(false)}
            aria-label="Cerrar aviso"
            className="w-8 h-8 rounded-lg flex items-center justify-center text-ink-muted hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
