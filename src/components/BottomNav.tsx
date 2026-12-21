'use client';

import { History, Package, ShoppingCart } from 'lucide-react';

export type TabId = 'inventario' | 'compras' | 'actividad';

interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
  cantidadPorComprar: number;
}

export default function BottomNav({
  activeTab,
  onChange,
  cantidadPorComprar,
}: BottomNavProps) {
  const tabs: {
    id: TabId;
    label: string;
    icon: typeof Package;
    badge?: number;
  }[] = [
    { id: 'inventario', label: 'Inventario', icon: Package },
    {
      id: 'compras',
      label: 'Por Comprar',
      icon: ShoppingCart,
      badge: cantidadPorComprar > 0 ? cantidadPorComprar : undefined,
    },
    { id: 'actividad', label: 'Actividad', icon: History },
  ];

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-2xl mx-auto grid grid-cols-3 h-16">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              className={`relative flex flex-col items-center justify-center gap-0.5 text-xs font-medium transition-colors ${
                active
                  ? 'text-emerald-600 font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {tab.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
                    {tab.badge > 99 ? '99+' : tab.badge}
                  </span>
                )}
              </div>
              <span>{tab.label}</span>
              {active && (
                <span className="absolute top-0 inset-x-6 h-0.5 rounded-b-full bg-emerald-600" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
