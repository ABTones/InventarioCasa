'use client';

import { useMemo, useState } from 'react';
import { AlertTriangle, Plus, Search, X } from 'lucide-react';
import { CATEGORIAS } from '@/lib/constants';
import { normalizarTexto } from '@/lib/utils';
import ProductoCard from './ProductoCard';
import type { Categoria, Producto } from '@/types/inventario';

interface InventarioViewProps {
  productos: Producto[];
  onAjustar: (id: string, delta: number) => void;
  onEditar: (producto: Producto) => void;
  onNuevo: () => void;
  onToggleListaCompra: (id: string) => void;
}

export default function InventarioView({
  productos,
  onAjustar,
  onEditar,
  onNuevo,
  onToggleListaCompra,
}: InventarioViewProps) {
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState<Categoria | 'Todas'>('Todas');
  const [soloBajos, setSoloBajos] = useState(false);

  const bajosCount = useMemo(
    () => productos.filter((p) => p.cantidad <= p.stockMinimo).length,
    [productos]
  );

  const filtrados = useMemo(() => {
    const q = normalizarTexto(busqueda);
    return productos
      .filter((p) => {
        if (categoriaActiva !== 'Todas' && p.categoria !== categoriaActiva) {
          return false;
        }
        if (soloBajos && p.cantidad > p.stockMinimo) {
          return false;
        }
        if (q && !normalizarTexto(p.nombre).includes(q)) {
          return false;
        }
        return true;
      })
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  }, [productos, categoriaActiva, soloBajos, busqueda]);

  return (
    <section className="space-y-4">
      {/* Buscador */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar producto (arroz, confort, pilas...)"
          className="w-full pl-10 pr-10 py-3 rounded-2xl bg-white border border-slate-200 text-sm text-slate-900 placeholder:text-slate-400 shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {busqueda && (
          <button
            type="button"
            onClick={() => setBusqueda('')}
            aria-label="Limpiar búsqueda"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filtros por categoría (scroll horizontal cómodo en móvil) */}
      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        <button
          type="button"
          onClick={() => setCategoriaActiva('Todas')}
          className={`shrink-0 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
            categoriaActiva === 'Todas'
              ? 'bg-slate-900 text-white border-slate-900'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          Todas ({productos.length})
        </button>

        {CATEGORIAS.map((cat) => {
          const active = categoriaActiva === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoriaActiva(cat.id)}
              className={`shrink-0 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                active
                  ? cat.activeTabClass
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <span>{cat.emoji}</span>
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Barra resumen + filtro bajo stock */}
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-slate-500">
          {filtrados.length} {filtrados.length === 1 ? 'producto' : 'productos'}
        </p>

        {bajosCount > 0 && (
          <button
            type="button"
            onClick={() => setSoloBajos((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
              soloBajos
                ? 'bg-amber-500 text-white border-amber-500'
                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Por acabarse ({bajosCount})</span>
          </button>
        )}
      </div>

      {/* Listado */}
      {filtrados.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-300 p-8 text-center">
          <p className="text-3xl mb-2">🔍</p>
          <p className="text-sm font-semibold text-slate-800">
            No encontramos productos aquí
          </p>
          <p className="text-xs text-slate-500 mt-1 mb-4">
            Prueba otra categoría o agrega un producto nuevo.
          </p>
          <button
            type="button"
            onClick={onNuevo}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar producto</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtrados.map((producto) => (
            <ProductoCard
              key={producto.id}
              producto={producto}
              onAjustar={onAjustar}
              onEditar={onEditar}
              onToggleListaCompra={onToggleListaCompra}
            />
          ))}
        </div>
      )}

      {/* Botón flotante para agregar producto con una mano */}
      <button
        type="button"
        onClick={onNuevo}
        aria-label="Agregar producto"
        className="fixed bottom-20 right-4 sm:right-auto sm:left-1/2 sm:translate-x-[248px] z-20 inline-flex items-center gap-2 px-4 py-3.5 rounded-full bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-semibold text-sm shadow-lg shadow-emerald-600/30 transition-all"
      >
        <Plus className="w-5 h-5 stroke-[2.5]" />
        <span>Agregar</span>
      </button>
    </section>
  );
}
