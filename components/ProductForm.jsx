'use client';

// ============================================================
// FORMULARIO DE PRODUCTO (crear y editar)
// Incluye subida de hasta 6 fotos con vista previa antes de guardar.
// ============================================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, MAX_IMAGES } from '@/lib/constants';

const EMPTY_PRODUCT = {
  name: '',
  description: '',
  category: CATEGORIES[0],
  condition: 'refurbished',
  price: '',
  status: 'available',
  brand: '',
  model: '',
  capacity: '',
  voltage: '',
  images: [],
};

export default function ProductForm({ initialProduct = null }) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [form, setForm] = useState(initialProduct || EMPTY_PRODUCT);
  // Fotos ya guardadas en Supabase (URLs) — solo en modo edición
  const [existingImages, setExistingImages] = useState(initialProduct?.images || []);
  // Fotos nuevas seleccionadas del dispositivo (aún no subidas)
  const [newFiles, setNewFiles] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const totalImages = existingImages.length + newFiles.length;

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // Selección de fotos con vista previa inmediata
  function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    const available = MAX_IMAGES - totalImages;
    if (files.length > available) {
      alert(`Solo puedes agregar ${available} foto(s) más (máximo ${MAX_IMAGES} por producto).`);
    }
    const accepted = files.slice(0, available).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setNewFiles((prev) => [...prev, ...accepted]);
    e.target.value = ''; // permite volver a elegir el mismo archivo
  }

  function removeNewFile(index) {
    setNewFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  function removeExistingImage(index) {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) return setError('El nombre del producto es obligatorio.');
    if (form.price === '' || Number(form.price) < 0) {
      return setError('Ingresa un precio válido en pesos chilenos.');
    }

    setSaving(true);
    try {
      // 1. Subir las fotos nuevas a Supabase Storage
      let uploadedUrls = [];
      if (newFiles.length > 0) {
        const formData = new FormData();
        newFiles.forEach(({ file }) => formData.append('files', file));
        const uploadRes = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await uploadRes.json();
        if (!uploadRes.ok) throw new Error(uploadData.error || 'Error al subir las fotos');
        uploadedUrls = uploadData.urls;
      }

      // 2. Guardar el producto con todas las fotos (existentes + nuevas)
      const payload = {
        ...form,
        price: parseInt(form.price, 10) || 0,
        images: [...existingImages, ...uploadedUrls],
      };

      const url = isEditing ? `/api/admin/products/${initialProduct.id}` : '/api/admin/products';
      const res = await fetch(url, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar el producto');

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const inputClass =
    'w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none';
  const labelClass = 'block text-sm font-medium text-zinc-300 mb-1';

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Nombre */}
      <div>
        <label className={labelClass}>Nombre del producto *</label>
        <input
          type="text"
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          placeholder="Ej: Horno convector industrial 10 bandejas"
          required
          className={inputClass}
        />
      </div>

      {/* Descripción */}
      <div>
        <label className={labelClass}>Descripción</label>
        <textarea
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          rows={5}
          placeholder="Describe el equipo: estado, reacondicionamiento realizado, detalles importantes…"
          className={inputClass}
        />
      </div>

      {/* Categoría + Condición */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Categoría *</label>
          <select
            value={form.category}
            onChange={(e) => setField('category', e.target.value)}
            className={inputClass}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>Condición *</label>
          <select
            value={form.condition}
            onChange={(e) => setField('condition', e.target.value)}
            className={inputClass}
          >
            <option value="refurbished">Reacondicionado</option>
            <option value="new">Nuevo</option>
          </select>
        </div>
      </div>

      {/* Precio + Estado */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Precio en CLP *</label>
          <input
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={(e) => setField('price', e.target.value)}
            placeholder="Ej: 1250000"
            required
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Estado</label>
          <select
            value={form.status}
            onChange={(e) => setField('status', e.target.value)}
            className={inputClass}
          >
            <option value="available">Disponible</option>
            <option value="reserved">Reservado</option>
            {isEditing && <option value="sold">Vendido</option>}
          </select>
        </div>
      </div>

      {/* Fotos */}
      <div>
        <label className={labelClass}>
          Fotos ({totalImages}/{MAX_IMAGES}) — la primera es la foto principal
        </label>

        <div className="grid grid-cols-3 gap-2">
          {/* Fotos existentes (edición) */}
          {existingImages.map((url, i) => (
            <div key={url} className="relative aspect-square rounded-lg overflow-hidden border border-zinc-700">
              {/* Vista previa simple con <img>: son miniaturas locales del formulario */}
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeExistingImage(i)}
                aria-label="Quitar foto"
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>
          ))}

          {/* Fotos nuevas con vista previa */}
          {newFiles.map(({ preview }, i) => (
            <div key={preview} className="relative aspect-square rounded-lg overflow-hidden border border-amber-500/50">
              <img src={preview} alt={`Foto nueva ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeNewFile(i)}
                aria-label="Quitar foto"
                className="absolute top-1 right-1 h-6 w-6 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>
          ))}

          {/* Botón para agregar fotos */}
          {totalImages < MAX_IMAGES && (
            <label className="aspect-square rounded-lg border-2 border-dashed border-zinc-700 hover:border-amber-500 flex flex-col items-center justify-center cursor-pointer text-zinc-500 hover:text-amber-500 transition-colors">
              <span className="text-2xl">+</span>
              <span className="text-xs">Agregar</span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFiles}
                className="hidden"
              />
            </label>
          )}
        </div>
      </div>

      {/* Ficha técnica (opcional) */}
      <fieldset className="rounded-xl border border-zinc-800 p-4">
        <legend className="px-2 text-sm font-medium text-zinc-400">
          Ficha técnica (opcional)
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Marca</label>
            <input
              type="text"
              value={form.brand || ''}
              onChange={(e) => setField('brand', e.target.value)}
              placeholder="Ej: Rational"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Modelo</label>
            <input
              type="text"
              value={form.model || ''}
              onChange={(e) => setField('model', e.target.value)}
              placeholder="Ej: SCC 101"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Capacidad</label>
            <input
              type="text"
              value={form.capacity || ''}
              onChange={(e) => setField('capacity', e.target.value)}
              placeholder="Ej: 10 bandejas GN 1/1"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Voltaje</label>
            <input
              type="text"
              value={form.voltage || ''}
              onChange={(e) => setField('voltage', e.target.value)}
              placeholder="Ej: 380V trifásico"
              className={inputClass}
            />
          </div>
        </div>
      </fieldset>

      {error && (
        <p className="rounded-lg bg-red-500/10 border border-red-500/30 px-4 py-3 text-sm text-red-400">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="flex-1 rounded-lg bg-amber-500 py-3 font-bold text-zinc-950 hover:bg-amber-400 transition-colors disabled:opacity-50"
        >
          {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Publicar producto'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin')}
          disabled={saving}
          className="rounded-lg border border-zinc-700 px-6 py-3 font-medium text-zinc-300 hover:bg-zinc-800 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
