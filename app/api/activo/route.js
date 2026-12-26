// ============================================================
// VISITA DIARIA A LA BASE DE DATOS
// Vercel la llama una vez al día (ver vercel.json) para que el plan
// gratis de Supabase no se pause por falta de uso.
// Solo lee un dato público; no modifica nada.
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';

export async function GET() {
  const supabase = getSupabase();
  if (!supabase) return NextResponse.json({ ok: false }, { status: 503 });
  const { error } = await supabase.from('settings').select('key').limit(1);
  if (error) {
    console.error('La base de datos no responde:', error.message);
    return NextResponse.json({ ok: false }, { status: 503 });
  }
  return NextResponse.json({ ok: true });
}
