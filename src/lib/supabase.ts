import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  Categoria,
  Movimiento,
  Producto,
  TipoMovimiento,
  UnidadMedida,
} from '@/types/inventario';

export interface ProductoRow {
  id: string;
  nombre: string;
  categoria: string;
  cantidad: number;
  stock_minimo: number;
  unidad: string;
  en_lista_manual: boolean;
  actualizado_por: string;
  actualizado_el: string;
  created_at?: string;
}

export interface MovimientoRow {
  id: string;
  producto_id: string | null;
  producto_nombre: string;
  categoria: string;
  tipo: string;
  delta: number;
  cantidad_resultante: number;
  usuario: string;
  fecha: string;
}

export function rowToProducto(row: ProductoRow): Producto {
  return {
    id: row.id,
    nombre: row.nombre,
    categoria: row.categoria as Categoria,
    cantidad: row.cantidad,
    stockMinimo: row.stock_minimo,
    unidad: row.unidad as UnidadMedida,
    enListaManual: row.en_lista_manual,
    actualizadoPor: row.actualizado_por,
    actualizadoEl: row.actualizado_el,
  };
}

export function rowToMovimiento(row: MovimientoRow): Movimiento {
  return {
    id: row.id,
    productoId: row.producto_id ?? '',
    productoNombre: row.producto_nombre,
    categoria: row.categoria as Categoria,
    tipo: row.tipo as TipoMovimiento,
    delta: row.delta,
    cantidadResultante: row.cantidad_resultante,
    usuario: row.usuario,
    fecha: row.fecha,
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedPin: string | null = null;

export function getSupabaseClient(pin: string): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    throw new Error('Faltan las variables de entorno de Supabase.');
  }

  if (cachedClient && cachedPin === pin) {
    return cachedClient;
  }

  cachedPin = pin;
  cachedClient = createClient(url, key, {
    global: {
      headers: {
        'x-casa-pin': pin,
      },
    },
    realtime: {
      params: {
        eventsPerSecond: 10,
      },
    },
  });

  return cachedClient;
}
