export type Categoria =
  | 'Alimentos'
  | 'Baño'
  | 'Aseo'
  | 'Herramientas'
  | 'Otros';

export type UnidadMedida =
  | 'unid'
  | 'kg'
  | 'g'
  | 'lt'
  | 'ml'
  | 'paq'
  | 'caja'
  | 'rollo';

export type Producto = {
  id: string;
  nombre: string;
  categoria: Categoria;
  cantidad: number;
  stockMinimo: number;
  unidad: UnidadMedida;
  enListaManual?: boolean;
  actualizadoPor?: string;
  actualizadoEl?: string; // ISO timestamp
};

export type TipoMovimiento =
  | 'suma'
  | 'resta'
  | 'compra'
  | 'creacion'
  | 'edicion'
  | 'eliminacion';

export type Movimiento = {
  id: string;
  productoId: string;
  productoNombre: string;
  categoria: Categoria;
  tipo: TipoMovimiento;
  delta: number;
  cantidadResultante: number;
  usuario: string;
  fecha: string; // ISO timestamp
};

export type SesionUsuario = {
  nombre: string;
  pin?: string;
  verificado: boolean;
};

export type ProductoInput = {
  nombre: string;
  categoria: Categoria;
  cantidad: number;
  stockMinimo: number;
  unidad: UnidadMedida;
  enListaManual?: boolean;
};
