// ============================================================
// API ADMIN: CONFIGURACIÓN (número de WhatsApp)
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';
import { DEFAULT_WHATSAPP } from '@/lib/constants';

// Siempre leer el valor actual de la base de datos (sin caché)
export const dynamic = 'force-dynamic';

// GET /api/admin/settings -> lee el número de WhatsApp actual
export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'whatsapp_number')
      .single();
    return NextResponse.json({ whatsapp_number: data?.value || DEFAULT_WHATSAPP });
  } catch (err) {
    return NextResponse.json({ whatsapp_number: DEFAULT_WHATSAPP });
  }
}

// PUT /api/admin/settings -> guarda el nuevo número de WhatsApp
export async function PUT(request) {
  try {
    const { whatsapp_number } = await request.json();

    // Validación simple: debe contener al menos 8 dígitos
    const digits = (whatsapp_number || '').replace(/\D/g, '');
    if (digits.length < 8) {
      return NextResponse.json(
        { error: 'El número no parece válido. Ejemplo: +56972299218' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from('settings')
      .upsert({ key: 'whatsapp_number', value: whatsapp_number.trim() });
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
