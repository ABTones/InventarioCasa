'use client';

import { useCallback, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import ActividadView from '@/components/ActividadView';
import BottomNav, { type TabId } from '@/components/BottomNav';
import ComprasView from '@/components/ComprasView';
import Header from '@/components/Header';
import InventarioView from '@/components/InventarioView';
import PinGateModal from '@/components/PinGateModal';
import ProductoModal from '@/components/ProductoModal';
import { useInventario } from '@/hooks/useInventario';
import type { Producto, ProductoInput } from '@/types/inventario';

type ToastState = {
  texto: string;
  tipo: 'ok' | 'error';
};

export default function HomePage() {
  const [toast, setToast] = useState<ToastState | null>(null);

  const mostrarToast = useCallback((texto: string, tipo: 'ok' | 'error' = 'ok') => {
    setToast({ texto, tipo });
    setTimeout(() => {
      setToast((prev) => (prev?.texto === texto ? null : prev));
    }, 3400);
  }, []);

  const manejarError = useCallback(
    (msg: string) => mostrarToast(msg, 'error'),
    [mostrarToast]
  );

  const {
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
  } = useInventario(manejarError);

  const [tab, setTab] = useState<TabId>('inventario');
  const [modalOpen, setModalOpen] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);
  const [defaultListaCompra, setDefaultListaCompra] = useState(false);

  if (!ready) {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-slate-50">
        <div className="w-8 h-8 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!sesion?.verificado) {
    return <PinGateModal onSuccess={iniciarSesion} />;
  }

  const abrirNuevo = (enListaCompra = false) => {
    setProductoEditando(null);
    setDefaultListaCompra(enListaCompra);
    setModalOpen(true);
  };

  const abrirEditar = (producto: Producto) => {
    setProductoEditando(producto);
    setDefaultListaCompra(false);
    setModalOpen(true);
  };

  const handleGuardarProducto = async (input: ProductoInput, existingId?: string) => {
    if (existingId) {
      await editarProducto(existingId, input);
      mostrarToast(`Actualizado: ${input.nombre}`);
    } else {
      const creado = await crearProducto(input);
      if (creado) {
        mostrarToast(`Agregado: ${input.nombre}`);
      }
    }
  };

  const handleConfirmarCompra = async (compras: Record<string, number>) => {
    const totalItems = Object.keys(compras).length;
    await confirmarCompra(compras);
    mostrarToast(
      `Compra sumada al inventario (${totalItems} ${totalItems === 1 ? 'producto' : 'productos'})`
    );
  };

  return (
    <div className="min-h-dvh flex flex-col bg-slate-50">
      <Header
        usuario={sesion.nombre}
        cantidadPorComprar={productosPorComprar.length}
        conectadoRealtime={conectadoRealtime}
        onCambiarUsuario={cerrarSesion}
        onIrACompras={() => setTab('compras')}
      />

      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-4 pb-24">
        {cargandoDatos && productos.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500">
            <div className="w-8 h-8 rounded-full border-4 border-emerald-600 border-t-transparent animate-spin" />
            <p className="text-xs font-medium">Cargando despensa de la casa...</p>
          </div>
        ) : (
          <>
            {tab === 'inventario' && (
              <InventarioView
                productos={productos}
                onAjustar={ajustarStock}
                onEditar={abrirEditar}
                onNuevo={() => abrirNuevo(false)}
                onToggleListaCompra={toggleListaCompraManual}
              />
            )}

            {tab === 'compras' && (
              <ComprasView
                productosPorComprar={productosPorComprar}
                onConfirmarCompra={handleConfirmarCompra}
                onQuitarManual={toggleListaCompraManual}
                onAgregarParaComprar={() => abrirNuevo(true)}
              />
            )}

            {tab === 'actividad' && (
              <ActividadView
                movimientos={movimientos}
                cargando={cargandoDatos}
                onSincronizar={async () => {
                  await sincronizarManual();
                  mostrarToast('Inventario sincronizado');
                }}
              />
            )}
          </>
        )}
      </main>

      <BottomNav
        activeTab={tab}
        onChange={setTab}
        cantidadPorComprar={productosPorComprar.length}
      />

      {modalOpen && (
        <ProductoModal
          key={productoEditando?.id ?? (defaultListaCompra ? 'nuevo-compra' : 'nuevo')}
          producto={productoEditando}
          defaultEnListaManual={defaultListaCompra}
          onClose={() => setModalOpen(false)}
          onSave={handleGuardarProducto}
          onDelete={async (id) => {
            await eliminarProducto(id);
            mostrarToast('Producto eliminado');
          }}
        />
      )}

      {toast && (
        <div
          className={`fixed top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full text-white text-xs font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap ${
            toast.tipo === 'error' ? 'bg-rose-600' : 'bg-slate-900'
          }`}
        >
          {toast.tipo === 'error' ? (
            <AlertCircle className="w-4 h-4 text-white" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
          <span>{toast.texto}</span>
        </div>
      )}
    </div>
  );
}
