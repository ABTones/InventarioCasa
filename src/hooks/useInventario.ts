'use client';

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { CASA_PIN } from '@/lib/constants';
import { cargarSesion, guardarSesion } from '@/lib/storage';
import {
  getSupabaseClient,
  rowToMovimiento,
  rowToProducto,
  type MovimientoRow,
  type ProductoRow,
} from '@/lib/supabase';
import { necesitaCompra } from '@/lib/utils';
import type {
  Movimiento,
  Producto,
  ProductoInput,
  SesionUsuario,
  TipoMovimiento,
} from '@/types/inventario';

const MAX_MOVIMIENTOS = 80;
const emptySubscribe = () => () => {};

/**
 * Hook principal de estado conectado a Supabase (PostgreSQL + Realtime).
 * Mantiene los cambios sincronizados al instante entre todos los celulares.
 */
export function useInventario(onError?: (msg: string) => void) {
  const ready = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const [productos, setProductos] = useState<Producto[]>([]);
  const [movimientos, setMovimientos] = useState<Movimiento[]>([]);
  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [conectadoRealtime, setConectadoRealtime] = useState(false);

  const [sesion, setSesion] = useState<SesionUsuario | null>(() => {
    const s = cargarSesion();
    if (!s || s.pin !== CASA_PIN) return null;
    return s;
  });

  const onErrorRef = useRef(onError);
  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const notificarError = useCallback((msg: string, err?: unknown) => {
    if (err) console.error(msg, err);
    onErrorRef.current?.(msg);
  }, []);

  const pinActivo = sesion?.verificado ? sesion.pin ?? '' : '';
  const nombreUsuario = sesion?.nombre || 'Casa';

  const fetchTodo = useCallback(
    async (pin: string) => {
      try {
        const supabase = getSupabaseClient(pin);
        const [prodRes, movRes] = await Promise.all([
          supabase.from('productos').select('*').order('nombre', { ascending: true }),
          supabase
            .from('movimientos')
            .select('*')
            .order('fecha', { ascending: false })
            .limit(MAX_MOVIMIENTOS),
        ]);

        if (prodRes.error) throw prodRes.error;
        if (movRes.error) throw movRes.error;

        setProductos(((prodRes.data ?? []) as ProductoRow[]).map(rowToProducto));
        setMovimientos(((movRes.data ?? []) as MovimientoRow[]).map(rowToMovimiento));
      } catch (err) {
        notificarError('No se pudo cargar el inventario desde la nube.', err);
      } finally {
        setCargandoDatos(false);
      }
    },
    [notificarError]
  );

  // Carga inicial + suscripción Realtime + resincronización al volver al celular
  useEffect(() => {
    if (!pinActivo) return;

    let cancelado = false;
    const supabase = getSupabaseClient(pinActivo);

    const cargarInicial = async () => {
      try {
        const [prodRes, movRes] = await Promise.all([
          supabase.from('productos').select('*').order('nombre', { ascending: true }),
          supabase
            .from('movimientos')
            .select('*')
            .order('fecha', { ascending: false })
            .limit(MAX_MOVIMIENTOS),
        ]);

        if (cancelado) return;
        if (prodRes.error) throw prodRes.error;
        if (movRes.error) throw movRes.error;

        setProductos(((prodRes.data ?? []) as ProductoRow[]).map(rowToProducto));
        setMovimientos(((movRes.data ?? []) as MovimientoRow[]).map(rowToMovimiento));
      } catch (err) {
        if (!cancelado) {
          notificarError('No se pudo cargar el inventario desde la nube.', err);
        }
      } finally {
        if (!cancelado) {
          setCargandoDatos(false);
        }
      }
    };

    void cargarInicial();

    const channel = supabase
      .channel('inventario-casa-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'productos' },
        (payload) => {
          const nuevo = rowToProducto(payload.new as ProductoRow);
          setProductos((prev) =>
            prev.some((p) => p.id === nuevo.id) ? prev : [...prev, nuevo]
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'productos' },
        (payload) => {
          const actualizado = rowToProducto(payload.new as ProductoRow);
          setProductos((prev) =>
            prev.map((p) => (p.id === actualizado.id ? actualizado : p))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'productos' },
        (payload) => {
          const oldId = (payload.old as Partial<ProductoRow>)?.id;
          if (!oldId) return;
          setProductos((prev) => prev.filter((p) => p.id !== oldId));
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'movimientos' },
        (payload) => {
          const mov = rowToMovimiento(payload.new as MovimientoRow);
          setMovimientos((prev) => {
            if (prev.some((m) => m.id === mov.id)) return prev;
            return [mov, ...prev].slice(0, MAX_MOVIMIENTOS);
          });
        }
      )
      .subscribe((status) => {
        setConectadoRealtime(status === 'SUBSCRIBED');
      });

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void fetchTodo(pinActivo);
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      cancelado = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      void supabase.removeChannel(channel);
    };
  }, [pinActivo, fetchTodo, notificarError]);

  const iniciarSesion = useCallback((nombre: string, pin: string) => {
    const nuevaSesion: SesionUsuario = {
      nombre: nombre.trim() || 'Familia',
      pin,
      verificado: true,
    };
    guardarSesion(nuevaSesion);
    setCargandoDatos(true);
    setSesion(nuevaSesion);
  }, []);

  const cerrarSesion = useCallback(() => {
    guardarSesion(null);
    setConectadoRealtime(false);
    setSesion(null);
  }, []);

  const registrarMovimiento = useCallback(
    async (
      productoId: string | null,
      productoNombre: string,
      categoria: Producto['categoria'],
      tipo: TipoMovimiento,
      delta: number,
      cantidadResultante: number
    ) => {
      if (!pinActivo) return;
      const supabase = getSupabaseClient(pinActivo);
      const { error } = await supabase.from('movimientos').insert({
        producto_id: productoId,
        producto_nombre: productoNombre,
        categoria,
        tipo,
        delta,
        cantidad_resultante: cantidadResultante,
        usuario: nombreUsuario,
      });
      if (error) {
        console.error('Error registrando movimiento:', error);
      }
    },
    [pinActivo, nombreUsuario]
  );

  const ajustarStock = useCallback(
    async (productoId: string, delta: number) => {
      if (!pinActivo) return;
      const actual = productos.find((p) => p.id === productoId);
      if (!actual) return;

      const nuevaCantidad = Math.max(0, actual.cantidad + delta);
      const deltaReal = nuevaCantidad - actual.cantidad;
      if (deltaReal === 0) return;

      const ahora = new Date().toISOString();
      const enListaManual =
        deltaReal > 0 && nuevaCantidad > actual.stockMinimo
          ? false
          : Boolean(actual.enListaManual);

      // Actualización optimista para respuesta instantánea en móvil
      setProductos((prev) =>
        prev.map((p) =>
          p.id === productoId
            ? {
                ...p,
                cantidad: nuevaCantidad,
                enListaManual,
                actualizadoPor: nombreUsuario,
                actualizadoEl: ahora,
              }
            : p
        )
      );

      try {
        const supabase = getSupabaseClient(pinActivo);
        const { error } = await supabase
          .from('productos')
          .update({
            cantidad: nuevaCantidad,
            en_lista_manual: enListaManual,
            actualizado_por: nombreUsuario,
            actualizado_el: ahora,
          })
          .eq('id', productoId);

        if (error) throw error;

        await registrarMovimiento(
          productoId,
          actual.nombre,
          actual.categoria,
          deltaReal > 0 ? 'suma' : 'resta',
          deltaReal,
          nuevaCantidad
        );
      } catch (err) {
        notificarError('Error al guardar cambio. Sincronizando...', err);
        void fetchTodo(pinActivo);
      }
    },
    [pinActivo, productos, nombreUsuario, registrarMovimiento, notificarError, fetchTodo]
  );

  const crearProducto = useCallback(
    async (input: ProductoInput) => {
      if (!pinActivo) return null;
      const ahora = new Date().toISOString();
      const cantidad = Math.max(0, input.cantidad);
      const stockMinimo = Math.max(0, input.stockMinimo);

      try {
        const supabase = getSupabaseClient(pinActivo);
        const { data, error } = await supabase
          .from('productos')
          .insert({
            nombre: input.nombre.trim(),
            categoria: input.categoria,
            cantidad,
            stock_minimo: stockMinimo,
            unidad: input.unidad,
            en_lista_manual: Boolean(input.enListaManual),
            actualizado_por: nombreUsuario,
            actualizado_el: ahora,
          })
          .select()
          .single();

        if (error) throw error;
        const nuevo = rowToProducto(data as ProductoRow);

        setProductos((prev) =>
          prev.some((p) => p.id === nuevo.id) ? prev : [...prev, nuevo]
        );

        await registrarMovimiento(
          nuevo.id,
          nuevo.nombre,
          nuevo.categoria,
          'creacion',
          nuevo.cantidad,
          nuevo.cantidad
        );
        return nuevo;
      } catch (err) {
        notificarError('No se pudo agregar el producto.', err);
        return null;
      }
    },
    [pinActivo, nombreUsuario, registrarMovimiento, notificarError]
  );

  const editarProducto = useCallback(
    async (productoId: string, input: ProductoInput) => {
      if (!pinActivo) return;
      const actual = productos.find((p) => p.id === productoId);
      if (!actual) return;

      const ahora = new Date().toISOString();
      const cantidad = Math.max(0, input.cantidad);
      const stockMinimo = Math.max(0, input.stockMinimo);
      const enListaManual = input.enListaManual ?? Boolean(actual.enListaManual);
      const delta = cantidad - actual.cantidad;

      setProductos((prev) =>
        prev.map((p) =>
          p.id === productoId
            ? {
                ...p,
                nombre: input.nombre.trim(),
                categoria: input.categoria,
                cantidad,
                stockMinimo,
                unidad: input.unidad,
                enListaManual,
                actualizadoPor: nombreUsuario,
                actualizadoEl: ahora,
              }
            : p
        )
      );

      try {
        const supabase = getSupabaseClient(pinActivo);
        const { error } = await supabase
          .from('productos')
          .update({
            nombre: input.nombre.trim(),
            categoria: input.categoria,
            cantidad,
            stock_minimo: stockMinimo,
            unidad: input.unidad,
            en_lista_manual: enListaManual,
            actualizado_por: nombreUsuario,
            actualizado_el: ahora,
          })
          .eq('id', productoId);

        if (error) throw error;

        await registrarMovimiento(
          productoId,
          input.nombre.trim(),
          input.categoria,
          'edicion',
          delta,
          cantidad
        );
      } catch (err) {
        notificarError('No se pudieron guardar los cambios.', err);
        void fetchTodo(pinActivo);
      }
    },
    [pinActivo, productos, nombreUsuario, registrarMovimiento, notificarError, fetchTodo]
  );

  const eliminarProducto = useCallback(
    async (productoId: string) => {
      if (!pinActivo) return;
      const actual = productos.find((p) => p.id === productoId);
      if (!actual) return;

      setProductos((prev) => prev.filter((p) => p.id !== productoId));

      try {
        const supabase = getSupabaseClient(pinActivo);
        const { error } = await supabase.from('productos').delete().eq('id', productoId);
        if (error) throw error;

        await registrarMovimiento(
          null,
          actual.nombre,
          actual.categoria,
          'eliminacion',
          -actual.cantidad,
          0
        );
      } catch (err) {
        notificarError('No se pudo eliminar el producto.', err);
        void fetchTodo(pinActivo);
      }
    },
    [pinActivo, productos, registrarMovimiento, notificarError, fetchTodo]
  );

  const toggleListaCompraManual = useCallback(
    async (productoId: string) => {
      if (!pinActivo) return;
      const actual = productos.find((p) => p.id === productoId);
      if (!actual) return;

      const nuevoValor = !actual.enListaManual;
      setProductos((prev) =>
        prev.map((p) =>
          p.id === productoId ? { ...p, enListaManual: nuevoValor } : p
        )
      );

      try {
        const supabase = getSupabaseClient(pinActivo);
        const { error } = await supabase
          .from('productos')
          .update({ en_lista_manual: nuevoValor })
          .eq('id', productoId);
        if (error) throw error;
      } catch (err) {
        notificarError('No se pudo actualizar la lista.', err);
        void fetchTodo(pinActivo);
      }
    },
    [pinActivo, productos, notificarError, fetchTodo]
  );

  const confirmarCompra = useCallback(
    async (compras: Record<string, number>) => {
      if (!pinActivo) return;
      const ahora = new Date().toISOString();
      const ids = Object.keys(compras).filter((id) => (compras[id] ?? 0) > 0);
      if (ids.length === 0) return;

      const afectados = productos.filter((p) => ids.includes(p.id));
      if (afectados.length === 0) return;

      setProductos((prev) =>
        prev.map((p) => {
          const sum = compras[p.id] ?? 0;
          if (sum <= 0) return p;
          return {
            ...p,
            cantidad: p.cantidad + sum,
            enListaManual: false,
            actualizadoPor: nombreUsuario,
            actualizadoEl: ahora,
          };
        })
      );

      try {
        const supabase = getSupabaseClient(pinActivo);

        const updates = afectados.map((p) => {
          const sum = compras[p.id] ?? 0;
          return supabase
            .from('productos')
            .update({
              cantidad: p.cantidad + sum,
              en_lista_manual: false,
              actualizado_por: nombreUsuario,
              actualizado_el: ahora,
            })
            .eq('id', p.id);
        });

        const resultados = await Promise.all(updates);
        const fallo = resultados.find((r) => r.error);
        if (fallo?.error) throw fallo.error;

        const movsPayload = afectados.map((p) => {
          const sum = compras[p.id] ?? 0;
          return {
            producto_id: p.id,
            producto_nombre: p.nombre,
            categoria: p.categoria,
            tipo: 'compra',
            delta: sum,
            cantidad_resultante: p.cantidad + sum,
            usuario: nombreUsuario,
          };
        });

        const { error: movErr } = await supabase.from('movimientos').insert(movsPayload);
        if (movErr) console.error('Error registrando compras:', movErr);
      } catch (err) {
        notificarError('Error al confirmar la compra. Sincronizando...', err);
        void fetchTodo(pinActivo);
      }
    },
    [pinActivo, productos, nombreUsuario, notificarError, fetchTodo]
  );

  const sincronizarManual = useCallback(async () => {
    if (!pinActivo) return;
    setCargandoDatos(true);
    await fetchTodo(pinActivo);
  }, [pinActivo, fetchTodo]);

  const productosPorComprar = useMemo(
    () => productos.filter(necesitaCompra),
    [productos]
  );

  return {
    ready,
    cargandoDatos,
    conectadoRealtime,
    productos,
    movimientos,
    productosPorComprar,
    sesion,
    iniciarSesion,
    cerrarSesion,
    ajustarStock,
    crearProducto,
    editarProducto,
    eliminarProducto,
    toggleListaCompraManual,
    confirmarCompra,
    sincronizarManual,
  };
}
