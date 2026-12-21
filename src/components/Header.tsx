'use client';

import { Home, LogOut, ShoppingCart } from 'lucide-react';

interface HeaderProps {
  usuario: string;
  cantidadPorComprar: number;
  conectadoRealtime: boolean;
  onCambiarUsuario: () => void;
  onIrACompras: () => void;
}

export default function Header({
  usuario,
  cantidadPorComprar,
  conectadoRealtime,
  onCambiarUsuario,
  onIrACompras,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-2xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Home className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-base font-bold text-slate-900 leading-tight truncate">
                InventarioCasa
              </h1>
              <span
                title={
                  conectadoRealtime
                    ? 'Sincronizado en tiempo real'
                    : 'Conectando en tiempo real...'
                }
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                  conectadoRealtime
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    conectadoRealtime ? 'bg-emerald-500' : 'bg-slate-400 animate-pulse'
                  }`}
                />
                {conectadoRealtime ? 'En vivo' : 'Sync'}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 leading-tight">
              Despensa y hogar compartidos
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {cantidadPorComprar > 0 && (
            <button
              type="button"
              onClick={onIrACompras}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold hover:bg-amber-100 transition-colors"
              title="Ver productos por comprar"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>{cantidadPorComprar}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCambiarUsuario}
            className="inline-flex items-center gap-1.5 pl-3 pr-2.5 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
            title="Cambiar usuario o bloquear con PIN"
          >
            <span className="max-w-[85px] truncate">{usuario}</span>
            <LogOut className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>
      </div>
    </header>
  );
}
