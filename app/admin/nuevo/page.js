'use client';

// PANEL ADMIN: agregar producto nuevo
import AdminNav from '@/components/AdminNav';
import ProductForm from '@/components/ProductForm';

export default function NewProductPage() {
  return (
    <div className="min-h-screen">
      <AdminNav />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-5">Agregar producto</h1>
        <ProductForm />
      </main>
    </div>
  );
}
