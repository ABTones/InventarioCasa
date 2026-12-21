'use client';

import { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { CATEGORIAS, UNIDADES } from '@/lib/constants';
import type {
  Categoria,
  Producto,
  ProductoInput,
  UnidadMedida,
} from '@/types/inventario';

interface ProductoModalProps {
  producto?: Producto | null;
  defaultEnListaManual?: boolean;
  onClose: () => void;
  onSave: (input: ProductoInput, existingId?: string) => void;
  onDelete?: (id: string) => void;
}

export default function ProductoModal({
  producto,
  defaultEnListaManual = false,
  onClose,
  onSave,
  onDelete,
}: ProductoModalProps) {
  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [categoria, setCategoria] = useState<Categoria>(
    producto?.categoria ?? 'Alimentos'
  );
  const [cantidad, setCantidad] = useState(
    producto ? String(producto.cantidad) : defaultEnListaManual ? '0' : '1'
  );
  const [stockMinimo, setStockMinimo] = useState(
    producto ? String(producto.stockMinimo) : '1'
  );
  const [unidad, setUnidad] = useState<UnidadMedida>(producto?.unidad ?? 'unid');
  const [enListaManual, setEnListaManual] = useState(
    producto ? Boolean(producto.enListaManual) : defaultEnListaManual
  );
  const [confirmandoBorrado, setConfirmandoBorrado] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nombreLimpio = nombre.trim();
    if (!nombreLimpio) {
      setError('Escribe el nombre del producto.');
      return;
    }

    const cantNum = Math.max(0, Number(cantidad) || 0);
    const minNum = Math.max(0, Number(stockMinimo) || 0);

    onSave(
      {
        nombre: nombreLimpio,
        categoria,
        cantidad: cantNum,
        stockMinimo: minNum,
        unidad,
        enListaManual,
      },
      producto?.id
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl p-5 sm:p-6 max-h-[92dvh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            {producto ? 'Editar producto' : 'Nuevo producto'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="p-2 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="prod-nombre"
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5"
            >
              Nombre
            </label>
            <input
              id="prod-nombre"
              type="text"
              autoFocus
              value={nombre}
              onChange={(e) => {
                setNombre(e.target.value);
                setError('');
              }}
              placeholder="Ej. Detergente líquido, Arroz, Pilas..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1.5">
              Categoría
            </span>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIAS.map((cat) => {
                const active = categoria === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategoria(cat.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                      active
                        ? cat.activeTabClass
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.emoji}</span>
                    <span>{cat.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="prod-cantidad"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
              >
                En casa
              </label>
              <input
                id="prod-cantidad"
                type="number"
                min={0}
                step="1"
                inputMode="numeric"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="prod-minimo"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
              >
                Mínimo
              </label>
              <input
                id="prod-minimo"
                type="number"
                min={0}
                step="1"
                inputMode="numeric"
                value={stockMinimo}
                onChange={(e) => setStockMinimo(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-900 text-center focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label
                htmlFor="prod-unidad"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
              >
                Unidad
              </label>
              <select
                id="prod-unidad"
                value={unidad}
                onChange={(e) => setUnidad(e.target.value as UnidadMedida)}
                className="w-full px-2.5 py-2.5 rounded-xl border border-slate-200 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {UNIDADES.map((u) => (
                  <option key={u.value} value={u.value}>
                    {u.value}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
            <div>
              <p className="text-sm font-medium text-slate-800">
                Agregar a &ldquo;Por Comprar&rdquo;
              </p>
              <p className="text-xs text-slate-500">
                También aparece solo si llega al mínimo
              </p>
            </div>
            <input
              type="checkbox"
              checked={enListaManual}
              onChange={(e) => setEnListaManual(e.target.checked)}
              className="w-5 h-5 accent-emerald-600 rounded"
            />
          </label>

          {error && (
            <p className="text-xs font-medium text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center gap-2 pt-2">
            {producto && onDelete && (
              <button
                type="button"
                onClick={() => {
                  if (!confirmandoBorrado) {
                    setConfirmandoBorrado(true);
                    return;
                  }
                  onDelete(producto.id);
                  onClose();
                }}
                className={`px-3.5 py-3 rounded-xl text-sm font-semibold inline-flex items-center gap-1.5 transition-colors ${
                  confirmandoBorrado
                    ? 'bg-rose-600 text-white hover:bg-rose-700'
                    : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>{confirmandoBorrado ? '¿Confirmar?' : 'Eliminar'}</span>
              </button>
            )}

            <button
              type="submit"
              className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-sm transition-colors"
            >
              {producto ? 'Guardar cambios' : 'Agregar al inventario'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
