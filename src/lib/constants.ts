import type { Categoria, UnidadMedida } from '@/types/inventario';

export type CategoriaConfig = {
  id: Categoria;
  label: string;
  emoji: string;
  badgeClass: string;
  activeTabClass: string;
};

export const CATEGORIAS: CategoriaConfig[] = [
  {
    id: 'Alimentos',
    label: 'Alimentos',
    emoji: '🍎',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    activeTabClass: 'bg-emerald-600 text-white border-emerald-600',
  },
  {
    id: 'Baño',
    label: 'Baño',
    emoji: '🧻',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
    activeTabClass: 'bg-sky-600 text-white border-sky-600',
  },
  {
    id: 'Aseo',
    label: 'Aseo',
    emoji: '🧽',
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    activeTabClass: 'bg-violet-600 text-white border-violet-600',
  },
  {
    id: 'Herramientas',
    label: 'Herramientas',
    emoji: '🔧',
    badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    activeTabClass: 'bg-amber-600 text-white border-amber-600',
  },
  {
    id: 'Otros',
    label: 'Otros',
    emoji: '📦',
    badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    activeTabClass: 'bg-slate-700 text-white border-slate-700',
  },
];

export const UNIDADES: { value: UnidadMedida; label: string }[] = [
  { value: 'unid', label: 'Unidades (unid)' },
  { value: 'paq', label: 'Paquetes (paq)' },
  { value: 'kg', label: 'Kilogramos (kg)' },
  { value: 'g', label: 'Gramos (g)' },
  { value: 'lt', label: 'Litros (lt)' },
  { value: 'ml', label: 'Mililitros (ml)' },
  { value: 'caja', label: 'Cajas (caja)' },
  { value: 'rollo', label: 'Rollos (rollo)' },
];

export const CASA_PIN = process.env.NEXT_PUBLIC_CASA_PIN || '5591';

export const MIEMBROS_SUGERIDOS = ['José', 'Rosa', 'Mickal', 'Noemí monstruo come galletas'];

export const STORAGE_KEYS = {
  PRODUCTOS: 'inventariocasa_productos_v1',
  MOVIMIENTOS: 'inventariocasa_movimientos_v1',
  SESION: 'inventariocasa_sesion_v1',
} as const;
