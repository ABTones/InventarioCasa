import { MOVIMIENTOS_INICIALES, PRODUCTOS_INICIALES } from '@/data/mockProductos';
import { STORAGE_KEYS } from './constants';
import type { Movimiento, Producto, SesionUsuario } from '@/types/inventario';

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Silenciar errores si localStorage está restringido o lleno
  }
}

export function cargarProductos(): Producto[] {
  const stored = readJson<Producto[] | null>(STORAGE_KEYS.PRODUCTOS, null);
  if (stored && Array.isArray(stored)) return stored;
  writeJson(STORAGE_KEYS.PRODUCTOS, PRODUCTOS_INICIALES);
  return PRODUCTOS_INICIALES;
}

export function guardarProductos(productos: Producto[]): void {
  writeJson(STORAGE_KEYS.PRODUCTOS, productos);
}

export function cargarMovimientos(): Movimiento[] {
  const stored = readJson<Movimiento[] | null>(STORAGE_KEYS.MOVIMIENTOS, null);
  if (stored && Array.isArray(stored)) return stored;
  writeJson(STORAGE_KEYS.MOVIMIENTOS, MOVIMIENTOS_INICIALES);
  return MOVIMIENTOS_INICIALES;
}

export function guardarMovimientos(movimientos: Movimiento[]): void {
  writeJson(STORAGE_KEYS.MOVIMIENTOS, movimientos);
}

export function cargarSesion(): SesionUsuario | null {
  return readJson<SesionUsuario | null>(STORAGE_KEYS.SESION, null);
}

export function guardarSesion(sesion: SesionUsuario | null): void {
  if (typeof window === 'undefined') return;
  if (!sesion) {
    window.localStorage.removeItem(STORAGE_KEYS.SESION);
    return;
  }
  writeJson(STORAGE_KEYS.SESION, sesion);
}

export function reiniciarDemoStorage(): { productos: Producto[]; movimientos: Movimiento[] } {
  guardarProductos(PRODUCTOS_INICIALES);
  guardarMovimientos(MOVIMIENTOS_INICIALES);
  return {
    productos: PRODUCTOS_INICIALES,
    movimientos: MOVIMIENTOS_INICIALES,
  };
}
