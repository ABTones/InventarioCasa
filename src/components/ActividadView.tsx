'use client';

import {
  MinusCircle,
  Pencil,
  PlusCircle,
  RefreshCw,
  ShoppingBag,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { formatearTiempoRelativo } from '@/lib/utils';
import type { Movimiento, TipoMovimiento } from '@/types/inventario';

interface ActividadViewProps {
  movimientos: Movimiento[];
  cargando: boolean;
  onSincronizar: () => void;
}

const MOVIMIENTO_META: Record<
  TipoMovimiento,
  { label: string; icon: typeof PlusCircle; badgeClass: string }
> = {
  suma: {
    label: 'Sumó stock',
    icon: PlusCircle,
    badgeClass: 'bg-emerald-100 text-emerald-700',
  },
  resta: {
    label: 'Usó / restó',
    icon: MinusCircle,
    badgeClass: 'bg-rose-100 text-rose-700',
  },
  compra: {
    label: 'Compró en súper',
    icon: ShoppingBag,
    badgeClass: 'bg-sky-100 text-sky-700',
  },
  creacion: {
    label: 'Agregó producto',
    icon: Sparkles,
    badgeClass: 'bg-violet-100 text-violet-700',
  },
  edicion: {
    label: 'Editó producto',
    icon: Pencil,
    badgeClass: 'bg-amber-100 text-amber-800',
  },
  eliminacion: {
    label: 'Eliminó producto',
    icon: Trash2,
    badgeClass: 'bg-slate-200 text-slate-700',
  },
};

export default function ActividadView({
  movimientos,
  cargando,
  onSincronizar,
}: ActividadViewProps) {
  return (
    <section className="space-y-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Actividad Reciente</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Registro compartido en tiempo real
          </p>
        </div>

        <button
          type="button"
          onClick={onSincronizar}
          disabled={cargando}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 disabled:opacity-60 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${cargando ? 'animate-spin' : ''}`} />
          <span>Sincronizar</span>
        </button>
      </div>

      {movimientos.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-3xl mb-2">🕒</p>
          <p className="text-sm font-semibold text-slate-700">
            Aún no hay movimientos registrados
          </p>
          <p className="text-xs text-slate-400 mt-1">
            Cada suma, resta o compra que haga alguien de la casa aparecerá aquí.
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {movimientos.map((m) => {
            const meta = MOVIMIENTO_META[m.tipo];
            const Icon = meta.icon;
            const deltaTexto =
              m.delta > 0 ? `+${m.delta}` : m.delta < 0 ? `${m.delta}` : '';

            return (
              <div
                key={m.id}
                className="bg-white rounded-2xl border border-slate-200 p-3.5 flex items-center gap-3"
              >
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${meta.badgeClass}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {m.productoNombre}
                  </p>
                  <p className="text-xs text-slate-500">
                    <span className="font-semibold text-slate-700">{m.usuario}</span>
                    {' · '}
                    {meta.label}
                    {' · '}
                    {formatearTiempoRelativo(m.fecha)}
                  </p>
                </div>

                <div className="text-right shrink-0">
                  {deltaTexto && (
                    <p
                      className={`text-sm font-extrabold tabular-nums ${
                        m.delta > 0 ? 'text-emerald-600' : 'text-rose-600'
                      }`}
                    >
                      {deltaTexto}
                    </p>
                  )}
                  {m.tipo !== 'eliminacion' && (
                    <p className="text-[11px] text-slate-400">
                      Quedó: {m.cantidadResultante}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
