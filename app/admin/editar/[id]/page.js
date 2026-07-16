'use client';

// PANEL ADMIN: editar producto existente
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import AdminNav from '@/components/AdminNav';
import ProductForm from '@/components/ProductForm';

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/admin/products/${id}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Producto no encontrado');
        setProduct(data.product);
      } catch (err) {
        setError(err.message);
      }
    }
    load();
  }, [id]);

  return (
    <div className="min-h-screen">
      <AdminNav />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-5">Editar producto</h1>
        {error && (
          <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
            {error}
          </p>
        )}
        {!product && !error && <p className="text-zinc-500">Cargando…</p>}
        {product && <ProductForm initialProduct={product} />}
      </main>
    </div>
  );
}
