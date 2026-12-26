'use client';

// ============================================================
// PANEL DE ADMINISTRACIÓN - VISTA PRINCIPAL
// Resumen de inventario + lista de todos los productos con
// cambio de estado de un toque, edición y eliminación.
// ============================================================
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import AdminNav from '@/components/AdminNav';
import ShareButton from '@/components/ShareButton';
import { formatCLP, shareText } from '@/lib/utils';
import { STATUS_LABELS, CONDITION_LABELS } from '@/lib/constants';

const STATUS_BUTTON_STYLES = {
  available: 'bg-emerald-600 text-white',
  reserved: 'bg-amber-500 text-ink-950',
  sold: 'bg-ink-600 text-white',
};

export default function AdminPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null); // producto que se está actualizando

  async function loadProducts() {
    try {
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cargar productos');
      setProducts(data.products || []);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  // Cambio de estado con un solo toque
  async function changeStatus(id, status) {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al cambiar el estado');
      setProducts((prev) => prev.map((p) => (p.id === id ? data.product : p)));
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  // Eliminar con confirmación
  async function deleteProduct(id, name) {
    if (!confirm(`¿Eliminar "${name}"?\n\nEsta acción no se puede deshacer.`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al eliminar');
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  // Resumen rápido para el header
  const counts = {
    available: products.filter((p) => p.status === 'available').length,
    reserved: products.filter((p) => p.status === 'reserved').length,
    sold: products.filter((p) => p.status === 'sold').length,
  };

  return (
    <div className="min-h-screen">
      <AdminNav />

      <main className="max-w-5xl mx-auto px-4 py-6">
        {/* Resumen rápido */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-center">
            <p className="text-3xl font-black text-emerald-400">{counts.available}</p>
            <p className="text-xs text-emerald-300/80 font-medium mt-1">Disponibles</p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-center">
            <p className="text-3xl font-black text-amber-400">{counts.reserved}</p>
            <p className="text-xs text-amber-300/80 font-medium mt-1">Reservados</p>
          </div>
          <div className="rounded-xl border border-ink-600 bg-ink-800/50 p-4 text-center">
            <p className="text-3xl font-black text-ink-300">{counts.sold}</p>
            <p className="text-xs text-ink-400 font-medium mt-1">Vendidos</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-between">
          <h1 className="text-lg font-bold">Productos ({products.length})</h1>
          <Link
            href="/admin/nuevo"
            className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-bold text-white hover:bg-brand-500 transition-colors"
          >
            + Agregar producto
          </Link>
        </div>

        {loading && <p className="mt-8 text-center text-ink-500">Cargando…</p>}
        {error && (
          <p className="mt-6 rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
            {error}. Revisa que Supabase esté configurado (ver README.md).
          </p>
        )}
        {!loading && !error && products.length === 0 && (
          <div className="mt-12 text-center text-ink-500">
            <p className="font-medium">Aún no hay productos.</p>
            <p className="text-sm mt-1">Agrega el primero con el botón "+ Agregar producto".</p>
          </div>
        )}

        {/* Lista de productos (tarjetas usables desde celular) */}
        <ul className="mt-4 space-y-3">
          {products.map((p) => (
            <li
              key={p.id}
              className={`rounded-xl border border-ink-800 bg-ink-900 p-3 sm:p-4 ${
                busyId === p.id ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="flex gap-3">
                {/* Miniatura */}
                <div className="relative h-20 w-24 shrink-0 rounded-lg overflow-hidden bg-ink-800">
                  {p.images?.[0] ? (
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      loading="lazy"
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center text-[10px] text-ink-500">
                      Sin foto
                    </div>
                  )}
                </div>

                {/* Datos */}
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-white leading-snug line-clamp-1">{p.name}</p>
                  <p className="text-xs text-ink-400 mt-0.5">
                    {p.category} · {CONDITION_LABELS[p.condition]}
                  </p>
                  <p className="text-brand-300 font-bold mt-1">{formatCLP(p.price)}</p>
                </div>

                {/* Acciones editar / eliminar */}
                <div className="flex flex-col gap-2 shrink-0">
                  <Link
                    href={`/admin/editar/${p.id}`}
                    className="rounded-lg bg-ink-800 px-3 py-1.5 text-xs font-medium text-ink-200 hover:bg-ink-700 text-center transition-colors"
                  >
                    Editar
                  </Link>
                  <button
                    onClick={() => deleteProduct(p.id, p.name)}
                    className="rounded-lg bg-red-950 px-3 py-1.5 text-xs font-medium text-red-400 hover:bg-red-900 transition-colors"
                  >
                    Eliminar
                  </button>
                </div>
              </div>

              {/* Cambio de estado con un toque */}
              <div className="mt-3 flex gap-2">
                {['available', 'reserved', 'sold'].map((status) => (
                  <button
                    key={status}
                    onClick={() => p.status !== status && changeStatus(p.id, status)}
                    className={`flex-1 rounded-lg py-2 text-xs font-bold transition-colors ${
                      p.status === status
                        ? STATUS_BUTTON_STYLES[status]
                        : 'bg-ink-800 text-ink-500 hover:bg-ink-700 hover:text-ink-200'
                    }`}
                  >
                    {STATUS_LABELS[status]}
                  </button>
                ))}
              </div>
              {p.status === 'available' && (
                <ShareButton
                  text={shareText(p)}
                  label="Compartir en grupos o Marketplace"
                  className="mt-2 w-full rounded-lg border border-ink-700 py-2.5 text-xs font-bold text-ink-200 hover:bg-ink-800"
                />
              )}
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
