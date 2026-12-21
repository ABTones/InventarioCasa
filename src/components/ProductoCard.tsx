'use client';

import { Minus, Pencil, Plus, ShoppingCart } from 'lucide-react';
import {
  formatearTiempoRelativo,
  getCategoriaConfig,
  necesitaCompra,
} from '@/lib/utils';
import type { Producto } from '@/types/inventario';

interface ProductoCardProps {
  producto: Producto;
  onAjustar: (id: string, delta: number) => void;
  onEditar: (producto: Producto) => void;
  onToggleListaCompra: (id: string) => void;
}

export default function ProductoCard({
  producto,
  onAjustar,
  onEditar,
  onToggleListaCompra,
}: ProductoCardProps) {
  const cat = getCategoriaConfig(producto.categoria);
  const agotado = producto.cantidad === 0;
  const bajoStock = !agotado && producto.cantidad <= producto.stockMinimo;
  const enLista = necesitaCompra(producto);

  return (
    <article
      className={`bg-white rounded-2xl border p-3.5 sm:p-4 shadow-xs transition-all ${
        agotado
          ? 'border-rose-200 bg-rose-50/20'
          : bajoStock
            ? 'border-amber-200 bg-amber-50/20'
            : 'border-slate-200/90'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 mb-1">
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full border ${cat.badgeClass}`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </span>

            {agotado && (
              <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
                Agotado
              </span>
            )}
            {bajoStock && (
              <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                Por acabarse
              </span>
            )}
            {!agotado && !bajoStock && producto.enListaManual && (
              <span className="inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                En lista súper
              </span>
            )}
          </div>

          <h3 className="text-base font-bold text-slate-900 leading-snug truncate">
            {producto.nombre}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5 truncate">
            Mín: {producto.stockMinimo} {producto.unidad}
            {producto.actualizadoPor && (
              <>
                {' · '}
                <span className="text-slate-500">{producto.actualizadoPor}</span>
                {' · '}
                {formatearTiempoRelativo(producto.actualizadoEl)}
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onToggleListaCompra(producto.id)}
            disabled={agotado || bajoStock}
            title={
              agotado || bajoStock
                ? 'Ya está en Por Comprar por stock bajo'
                : producto.enListaManual
                  ? 'Quitar de Por Comprar'
                  : 'Agregar a Por Comprar'
            }
            className={`p-2 rounded-xl transition-colors ${
              enLista
                ? 'bg-amber-100 text-amber-700'
                : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
            } disabled:opacity-75`}
          >
            <ShoppingCart className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onEditar(producto)}
            aria-label={`Editar ${producto.nombre}`}
            className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Controles táctiles grandes para celular */}
      <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
        <span className="text-xs font-medium text-slate-500">Stock en casa</span>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onAjustar(producto.id, -1)}
            disabled={producto.cantidad <= 0}
            aria-label={`Restar 1 ${producto.nombre}`}
            className="w-11 h-11 rounded-xl bg-slate-100 hover:bg-rose-100 hover:text-rose-700 active:scale-95 disabled:opacity-35 disabled:pointer-events-none flex items-center justify-center text-slate-700 transition-all"
          >
            <Minus className="w-5 h-5 stroke-[2.5]" />
          </button>

          <div className="min-w-[74px] text-center px-2">
            <span
              className={`text-xl font-extrabold tabular-nums ${
                agotado
                  ? 'text-rose-600'
                  : bajoStock
                    ? 'text-amber-700'
                    : 'text-slate-900'
              }`}
            >
              {producto.cantidad}
            </span>
            <span className="text-xs font-medium text-slate-500 ml-1">
              {producto.unidad}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onAjustar(producto.id, 1)}
            aria-label={`Sumar 1 ${producto.nombre}`}
            className="w-11 h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 flex items-center justify-center text-white shadow-sm shadow-emerald-600/20 transition-all"
          >
            <Plus className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      </div>
    </article>
  );
}
