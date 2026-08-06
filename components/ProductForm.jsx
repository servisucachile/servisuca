'use client';

// ============================================================
// FORMULARIO DE PRODUCTO (crear y editar)
// Incluye subida de hasta 6 fotos con vista previa antes de guardar.
// Los campos están preparados para que el teclado del iPhone
// se comporte con normalidad (ver comentarios más abajo).
// ============================================================
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CATEGORIES, MAX_IMAGES } from '@/lib/constants';
import { formatCLP } from '@/lib/utils';
import { comprimirImagen, pesoLegible } from '@/lib/imagen';

// Lee la respuesta del servidor sin romperse si no viene en JSON.
// (Cuando el envío es muy pesado, el servidor responde texto plano y
// el navegador lanzaba un error incomprensible para el usuario.)
async function leerRespuesta(res) {
  const texto = await res.text();
  try {
    return JSON.parse(texto);
  } catch {
    if (res.status === 413) {
      throw new Error(
        'La foto pesa demasiado para enviarla. Prueba con una imagen más liviana.'
      );
    }
    throw new Error(
      `El servidor respondió con un error (${res.status}). Revisa tu conexión e intenta de nuevo.`
    );
  }
}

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

  const [form, setForm] = useState(
    initialProduct
      ? { ...initialProduct, price: String(initialProduct.price ?? '') }
      : EMPTY_PRODUCT
  );
  // Fotos ya guardadas en Supabase (URLs) — solo en modo edición
  const [existingImages, setExistingImages] = useState(initialProduct?.images || []);
  // Fotos nuevas seleccionadas del dispositivo (aún no subidas)
  const [newFiles, setNewFiles] = useState([]); // [{ file, preview }]
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [optimizando, setOptimizando] = useState(false); // comprimiendo fotos
  const [progreso, setProgreso] = useState(''); // "Subiendo foto 2 de 4…"

  const totalImages = existingImages.length + newFiles.length;

  function setField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  // El precio solo acepta dígitos: así el iPhone muestra el teclado
  // numérico y nunca entran letras ni símbolos por error.
  function setPrice(value) {
    setField('price', value.replace(/\D/g, ''));
  }

  // En el celular, pulsar "Enter" dentro de un campo enviaba el formulario
  // a medio llenar. Ahora salta al siguiente campo, como es habitual.
  function handleKeyDown(e) {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA') return;
    e.preventDefault();
    const fields = Array.from(
      e.currentTarget.querySelectorAll('input:not([type="file"]), select, textarea')
    );
    const next = fields[fields.indexOf(e.target) + 1];
    if (next) next.focus();
    else e.target.blur(); // último campo: cierra el teclado
  }

  // Selección de fotos: se reducen en el propio teléfono antes de subirlas.
  // Una foto de iPhone pesa varios MB y el servidor solo acepta hasta 4,5 MB.
  async function handleFiles(e) {
    const files = Array.from(e.target.files || []);
    e.target.value = ''; // permite volver a elegir el mismo archivo
    if (files.length === 0) return;

    const available = MAX_IMAGES - totalImages;
    if (files.length > available) {
      alert(`Solo puedes agregar ${available} foto(s) más (máximo ${MAX_IMAGES} por producto).`);
    }

    setError('');
    setOptimizando(true);
    try {
      const aceptadas = [];
      for (const original of files.slice(0, available)) {
        const file = await comprimirImagen(original);
        aceptadas.push({ file, preview: URL.createObjectURL(file) });
      }
      setNewFiles((prev) => [...prev, ...aceptadas]);
    } catch {
      setError('No se pudieron preparar las fotos. Intenta con otras imágenes.');
    } finally {
      setOptimizando(false);
    }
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
    if (form.price === '') return setError('Ingresa el precio en pesos chilenos.');

    setSaving(true);
    try {
      // 1. Subir las fotos nuevas a Supabase Storage, DE UNA EN UNA.
      // Enviarlas todas juntas superaba el límite de tamaño del servidor.
      const uploadedUrls = [];
      for (let i = 0; i < newFiles.length; i++) {
        setProgreso(`Subiendo foto ${i + 1} de ${newFiles.length}…`);
        const formData = new FormData();
        formData.append('files', newFiles[i].file);
        const uploadRes = await fetch('/api/admin/upload', {
          method: 'POST',
          body: formData,
        });
        const uploadData = await leerRespuesta(uploadRes);
        if (!uploadRes.ok) throw new Error(uploadData.error || 'Error al subir las fotos');
        uploadedUrls.push(...uploadData.urls);
      }
      setProgreso('Guardando producto…');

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
      const data = await leerRespuesta(res);
      if (!res.ok) throw new Error(data.error || 'Error al guardar el producto');

      router.push('/admin');
      router.refresh();
    } catch (err) {
      setError(err.message);
      setSaving(false);
      setProgreso('');
    }
  }

  const inputClass =
    'w-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2.5 text-white placeholder:text-ink-500 focus:border-brand-500 focus:outline-none';
  const labelClass = 'block text-sm font-medium text-ink-300 mb-1';

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown} className="space-y-5">
      {/* Nombre */}
      <div>
        <label htmlFor="name" className={labelClass}>
          Nombre del producto *
        </label>
        <input
          id="name"
          name="name"
          type="text"
          value={form.name}
          onChange={(e) => setField('name', e.target.value)}
          placeholder="Ej: Horno convector industrial 10 bandejas"
          required
          // El corrector de iOS cambiaba palabras técnicas al escribirlas
          autoCapitalize="sentences"
          autoCorrect="off"
          spellCheck={false}
          enterKeyHint="next"
          className={inputClass}
        />
      </div>

      {/* Descripción */}
      <div>
        <label htmlFor="description" className={labelClass}>
          Descripción
        </label>
        <textarea
          id="description"
          name="description"
          value={form.description}
          onChange={(e) => setField('description', e.target.value)}
          rows={5}
          placeholder="Describe el equipo: estado, trabajos realizados, detalles importantes…"
          autoCapitalize="sentences"
          enterKeyHint="enter"
          className={inputClass}
        />
      </div>

      {/* Categoría + Condición */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="category" className={labelClass}>
            Categoría *
          </label>
          <select
            id="category"
            name="category"
            value={form.category}
            onChange={(e) => setField('category', e.target.value)}
            className={inputClass}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="condition" className={labelClass}>
            Condición *
          </label>
          <select
            id="condition"
            name="condition"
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
          <label htmlFor="price" className={labelClass}>
            Precio en CLP *
          </label>
          <input
            id="price"
            name="price"
            // "text" + inputMode numérico: en el iPhone abre el teclado de
            // números y deja usar la tecla de borrar con normalidad.
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={form.price}
            onChange={(e) => setPrice(e.target.value)}
            placeholder="1250000"
            required
            autoComplete="off"
            enterKeyHint="next"
            className={inputClass}
          />
          {/* Confirmación en pesos para evitar errores de ceros */}
          <p className="mt-1 text-xs text-brand-300 font-medium h-4">
            {form.price ? formatCLP(parseInt(form.price, 10)) : ''}
          </p>
        </div>
        <div>
          <label htmlFor="status" className={labelClass}>
            Estado
          </label>
          <select
            id="status"
            name="status"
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
        <span className={labelClass}>
          Fotos ({totalImages}/{MAX_IMAGES}) — la primera es la foto principal
        </span>
        {optimizando && (
          <p className="mb-2 text-xs text-brand-300">
            Preparando las fotos… (se reducen automáticamente para que suban rápido)
          </p>
        )}

        <div className="grid grid-cols-3 gap-2">
          {/* Fotos existentes (edición) */}
          {existingImages.map((url, i) => (
            <div
              key={url}
              className="relative aspect-square rounded-lg overflow-hidden border border-ink-700"
            >
              {/* Vista previa simple con <img>: son miniaturas locales del formulario */}
              <img src={url} alt={`Foto ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeExistingImage(i)}
                aria-label="Quitar foto"
                className="absolute top-1 right-1 h-7 w-7 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                ✕
              </button>
            </div>
          ))}

          {/* Fotos nuevas con vista previa */}
          {newFiles.map(({ preview, file }, i) => (
            <div
              key={preview}
              className="relative aspect-square rounded-lg overflow-hidden border border-brand-500/60"
            >
              <img src={preview} alt={`Foto nueva ${i + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeNewFile(i)}
                aria-label="Quitar foto"
                className="absolute top-1 right-1 h-7 w-7 rounded-full bg-red-600 text-white text-xs font-bold"
              >
                ✕
              </button>
              <span className="absolute bottom-0 inset-x-0 bg-ink-950/75 text-[10px] text-ink-200 text-center py-0.5">
                {pesoLegible(file.size)}
              </span>
            </div>
          ))}

          {/* Botón para agregar fotos */}
          {totalImages < MAX_IMAGES && (
            <label className="aspect-square rounded-lg border-2 border-dashed border-ink-700 hover:border-brand-500 flex flex-col items-center justify-center cursor-pointer text-ink-500 hover:text-brand-400 transition-colors">
              <span className="text-2xl">+</span>
              <span className="text-xs">Agregar</span>
              <input type="file" accept="image/*" multiple onChange={handleFiles} className="hidden" />
            </label>
          )}
        </div>
      </div>

      {/* Ficha técnica (opcional) */}
      <fieldset className="rounded-xl border border-ink-800 p-4">
        <legend className="px-2 text-sm font-medium text-ink-400">
          Ficha técnica (opcional)
        </legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="brand" className={labelClass}>
              Marca
            </label>
            <input
              id="brand"
              name="brand"
              type="text"
              value={form.brand || ''}
              onChange={(e) => setField('brand', e.target.value)}
              placeholder="Ej: Rational"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="model" className={labelClass}>
              Modelo
            </label>
            <input
              id="model"
              name="model"
              type="text"
              value={form.model || ''}
              onChange={(e) => setField('model', e.target.value)}
              placeholder="Ej: SCC 101"
              // Códigos y modelos: sin mayúscula automática ni corrector
              autoCapitalize="characters"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="capacity" className={labelClass}>
              Capacidad
            </label>
            <input
              id="capacity"
              name="capacity"
              type="text"
              value={form.capacity || ''}
              onChange={(e) => setField('capacity', e.target.value)}
              placeholder="Ej: 10 bandejas GN 1/1"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="next"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="voltage" className={labelClass}>
              Voltaje
            </label>
            <input
              id="voltage"
              name="voltage"
              type="text"
              value={form.voltage || ''}
              onChange={(e) => setField('voltage', e.target.value)}
              placeholder="Ej: 380V trifásico"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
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

      {saving && progreso && (
        <p className="rounded-lg bg-brand-600/10 border border-brand-600/30 px-4 py-3 text-sm text-brand-300">
          {progreso}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving || optimizando}
          className="flex-1 rounded-lg bg-brand-600 py-3 font-bold text-white hover:bg-brand-500 transition-colors disabled:opacity-50"
        >
          {saving ? 'Guardando…' : isEditing ? 'Guardar cambios' : 'Publicar producto'}
        </button>
        <button
          type="button"
          onClick={() => router.push('/admin')}
          disabled={saving}
          className="rounded-lg border border-ink-700 px-6 py-3 font-medium text-ink-300 hover:bg-ink-800 transition-colors disabled:opacity-50"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
