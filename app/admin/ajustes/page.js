'use client';

// ============================================================
// PANEL ADMIN: AJUSTES
// Permite cambiar el número de WhatsApp sin tocar código.
// ============================================================
import { useEffect, useState } from 'react';
import AdminNav from '@/components/AdminNav';

export default function SettingsPage() {
  const [whatsapp, setWhatsapp] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { type: 'ok'|'error', text }

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((res) => res.json())
      .then((data) => setWhatsapp(data.whatsapp_number || ''))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ whatsapp_number: whatsapp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al guardar');
      setMessage({ type: 'ok', text: 'Número de WhatsApp actualizado correctamente.' });
    } catch (err) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="min-h-screen">
      <AdminNav />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="text-xl font-bold mb-5">Ajustes</h1>

        <form
          onSubmit={handleSave}
          className="rounded-xl border border-zinc-800 bg-zinc-900 p-5 space-y-4"
        >
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-zinc-300 mb-1">
              Número de WhatsApp del negocio
            </label>
            <input
              id="whatsapp"
              type="tel"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+56972299218"
              disabled={loading}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-white focus:border-amber-500 focus:outline-none disabled:opacity-50"
            />
            <p className="mt-2 text-xs text-zinc-500">
              Incluye el código de país. Ejemplo: +56972299218. Todos los botones de
              WhatsApp del catálogo usarán este número de inmediato.
            </p>
          </div>

          {message && (
            <p
              className={`rounded-lg px-4 py-3 text-sm border ${
                message.type === 'ok'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-red-500/10 border-red-500/30 text-red-400'
              }`}
            >
              {message.text}
            </p>
          )}

          <button
            type="submit"
            disabled={saving || loading}
            className="w-full rounded-lg bg-amber-500 py-3 font-bold text-zinc-950 hover:bg-amber-400 transition-colors disabled:opacity-50"
          >
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-900 p-5 text-sm text-zinc-400 space-y-2">
          <p className="font-semibold text-zinc-300">Cambiar usuario y contraseña del panel</p>
          <p>
            Las credenciales se definen en las variables de entorno{' '}
            <code className="text-amber-400">ADMIN_USER</code> y{' '}
            <code className="text-amber-400">ADMIN_PASSWORD</code>. En Vercel:
            Settings → Environment Variables → editar y volver a desplegar.
          </p>
        </div>
      </main>
    </div>
  );
}
