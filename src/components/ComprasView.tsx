'use client';

import { useMemo, useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { calcularCantidadSugerida, getCategoriaConfig } from '@/lib/utils';
import type { Producto } from '@/types/inventario';

interface ComprasViewProps {
  productosPorComprar: Producto[];
  onConfirmarCompra: (compras: Record<string, number>) => void;
  onQuitarManual: (id: string) => void;
  onAgregarParaComprar: () => void;
}

export default function ComprasView({
  productosPorComprar,
  onConfirmarCompra,
  onQuitarManual,
  onAgregarParaComprar,
}: ComprasViewProps) {
  const [seleccionados, setSeleccionados] = useState<Record<string, boolean>>({});
  const [cantidades, setCantidades] = useState<Record<string, number>>({});

  const marcadosCount = useMemo(
    () => productosPorComprar.filter((p) => seleccionados[p.id]).length,
    [productosPorComprar, seleccionados]
  );

  const toggleSeleccion = (id: string) => {
    setSeleccionados((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const cambiarCantidad = (producto: Producto, delta: number) => {
    const sugerida = calcularCantidadSugerida(producto);
    setCantidades((prev) => ({
      ...prev,
      [producto.id]: Math.max(1, (prev[producto.id] ?? sugerida) + delta),
    }));
  };

  const handleConfirmar = () => {
    const payload: Record<string, number> = {};
    for (const p of productosPorComprar) {
      if (seleccionados[p.id]) {
        payload[p.id] = cantidades[p.id] ?? calcularCantidadSugerida(p);
      }
    }
    onConfirmarCompra(payload);
    setSeleccionados({});
  };

  return (
    <section className="space-y-4 pb-20">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">Lista del Supermercado</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {productosPorComprar.length === 0
              ? '¡Todo en casa tiene buen stock!'
              : `${productosPorComprar.length} ${productosPorComprar.length === 1 ? 'producto por reponer' : 'productos por reponer'}`}
          </p>
        </div>

        <button
          type="button"
          onClick={onAgregarParaComprar}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Anotar algo</span>
        </button>
      </div>

      {productosPorComprar.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-10 text-center">
          <p className="text-4xl mb-3">✅</p>
          <p className="text-base font-bold text-slate-800">Nada pendiente por comprar</p>
          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
            Cuando algún producto baje de su stock mínimo o lo marques con el carrito, aparecerá aquí automáticamente.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {productosPorComprar.map((p) => {
            const cat = getCategoriaConfig(p.categoria);
            const marcado = Boolean(seleccionados[p.id]);
            const cantLlevar = cantidades[p.id] ?? calcularCantidadSugerida(p);
            const esSoloManual = p.cantidad > p.stockMinimo && p.enListaManual;

            return (
              <div
                key={p.id}
                className={`bg-white rounded-2xl border p-3.5 transition-all flex items-center gap-3 ${
                  marcado
                    ? 'border-emerald-400 bg-emerald-50/40 shadow-xs'
                    : 'border-slate-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleSeleccion(p.id)}
                  className="flex items-center gap-3 flex-1 min-w-0 text-left"
                >
                  <span
                    className={`w-7 h-7 rounded-lg border-2 flex items-center justify-center shrink-0 transition-colors ${
                      marcado
                        ? 'bg-emerald-600 border-emerald-600 text-white'
                        : 'border-slate-300 bg-white'
                    }`}
                  >
                    {marcado && <Check className="w-4 h-4 stroke-[3]" />}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs">{cat.emoji}</span>
                      <p
                        className={`text-sm font-bold truncate ${
                          marcado ? 'line-through text-slate-500' : 'text-slate-900'
                        }`}
                      >
                        {p.nombre}
                      </p>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      En casa:{' '}
                      <strong className={p.cantidad === 0 ? 'text-rose-600' : ''}>
                        {p.cantidad} {p.unidad}
                      </strong>
                      {' · '}Mín: {p.stockMinimo}
                    </p>
                  </div>
                </button>

                {/* Selector cuántas unidades lleva al carrito */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(p, -1)}
                    aria-label="Disminuir cantidad a comprar"
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-bold text-slate-900 tabular-nums">
                    +{cantLlevar}
                  </span>
                  <button
                    type="button"
                    onClick={() => cambiarCantidad(p, 1)}
                    aria-label="Aumentar cantidad a comprar"
                    className="w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>

                  {esSoloManual && (
                    <button
                      type="button"
                      onClick={() => onQuitarManual(p.id)}
                      title="Quitar de la lista"
                      className="w-8 h-8 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 flex items-center justify-center ml-0.5"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {marcadosCount > 0 && (
        <div className="fixed bottom-20 inset-x-4 z-20 max-w-xl mx-auto">
          <button
            type="button"
            onClick={handleConfirmar}
            className="w-full py-4 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-sm shadow-xl shadow-emerald-600/30 flex items-center justify-center gap-2 transition-all"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>
              Confirmar compra ({marcadosCount}{' '}
              {marcadosCount === 1 ? 'producto' : 'productos'})
            </span>
          </button>
        </div>
      )}
    </section>
  );
}
