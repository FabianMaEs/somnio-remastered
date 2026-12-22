import React from 'react';
import { BookOpen, Calendar, BarChart3 } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'feed', label: 'Diario', icon: BookOpen },
  { id: 'calendar', label: 'Calendario', icon: Calendar },
  { id: 'analytics', label: 'Analíticas', icon: BarChart3 }
];

export function BottomNav({ activeTab, setActiveTab }) {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 left-0 right-0 z-40 bg-canvas border-t border-line pb-safe"
    >
      <div className="max-w-[480px] mx-auto grid grid-cols-3 h-14">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 transition-colors whitespace-nowrap ${
                isActive ? 'text-accent font-semibold' : 'text-ink-muted hover:text-ink font-medium'
              }`}
            >
              {isActive && (
                <span className="absolute top-0 left-6 right-6 h-0.5 bg-accent rounded-full" />
              )}
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-meta leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
