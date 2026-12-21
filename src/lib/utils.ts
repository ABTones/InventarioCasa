import { CATEGORIAS } from './constants';
import type { Categoria, Producto } from '@/types/inventario';

/** Genera un identificador único legible para registros locales. */
export function generarId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Obtiene la configuración visual de una categoría. */
export function getCategoriaConfig(categoria: Categoria) {
  return CATEGORIAS.find((c) => c.id === categoria) ?? CATEGORIAS[CATEGORIAS.length - 1];
}

/** Determina si un producto debe aparecer en la lista "Por Comprar". */
export function necesitaCompra(producto: Producto): boolean {
  return Boolean(producto.enListaManual) || producto.cantidad <= producto.stockMinimo;
}

/** Calcula una cantidad sugerida para comprar y superar el stock mínimo. */
export function calcularCantidadSugerida(producto: Producto): number {
  if (producto.cantidad <= producto.stockMinimo) {
    return Math.max(1, producto.stockMinimo - producto.cantidad + 1);
  }
  return 1;
}

/** Formatea una fecha ISO en texto relativo corto en español. */
export function formatearTiempoRelativo(isoDate?: string): string {
  if (!isoDate) return 'Sin registros';
  const fecha = new Date(isoDate);
  if (Number.isNaN(fecha.getTime())) return 'Sin registros';

  const diffSeg = Math.floor((Date.now() - fecha.getTime()) / 1000);
  if (diffSeg < 60) return 'Hace un momento';

  const diffMin = Math.floor(diffSeg / 60);
  if (diffMin < 60) return `Hace ${diffMin} min`;

  const diffHoras = Math.floor(diffMin / 60);
  if (diffHoras < 24) return `Hace ${diffHoras} h`;

  const diffDias = Math.floor(diffHoras / 24);
  if (diffDias === 1) return 'Ayer';
  if (diffDias < 7) return `Hace ${diffDias} días`;

  return fecha.toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'short',
  });
}

/** Normaliza texto para búsqueda insensible a tildes y mayúsculas. */
export function normalizarTexto(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}
