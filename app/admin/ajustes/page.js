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
          className="rounded-xl border border-ink-800 bg-ink-900 p-5 space-y-4"
        >
          <div>
            <label htmlFor="whatsapp" className="block text-sm font-medium text-ink-300 mb-1">
              Número de WhatsApp del negocio
            </label>
            <input
              id="whatsapp"
              name="whatsapp"
              // Teclado de teléfono en el iPhone, con el signo + disponible
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="+56972299218"
              disabled={loading}
              className="w-full rounded-lg border border-ink-700 bg-ink-950 px-3 py-2.5 text-white placeholder:text-ink-500 focus:border-brand-500 focus:outline-none disabled:opacity-50"
            />
            <p className="mt-2 text-xs text-ink-500">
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
            className="w-full rounded-lg bg-brand-600 py-3 font-bold text-white hover:bg-brand-500 transition-colors disabled:opacity-50"
          >
            {saving ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-ink-800 bg-ink-900 p-5 text-sm text-ink-400 space-y-2">
          <p className="font-semibold text-ink-200">Cambiar usuario y contraseña del panel</p>
          <p>
            Las credenciales se definen en las variables de entorno{' '}
            <code className="text-brand-300">ADMIN_USER</code> y{' '}
            <code className="text-brand-300">ADMIN_PASSWORD</code>. En Vercel:
            Settings → Environment Variables → editar y volver a desplegar.
          </p>
        </div>
      </main>
    </div>
  );
}
