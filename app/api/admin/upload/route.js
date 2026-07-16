// ============================================================
// API ADMIN: SUBIDA DE FOTOS A SUPABASE STORAGE
// Recibe archivos desde el formulario del panel y devuelve
// las URLs públicas para guardarlas en el producto.
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const files = formData.getAll('files');

    if (!files.length) {
      return NextResponse.json({ error: 'No se recibieron archivos' }, { status: 400 });
    }
    if (files.length > 6) {
      return NextResponse.json({ error: 'Máximo 6 fotos por producto' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    const urls = [];

    for (const file of files) {
      // Nombre único para evitar colisiones: fecha + aleatorio + extensión
      const ext = (file.name?.split('.').pop() || 'jpg').toLowerCase();
      const path = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const buffer = Buffer.from(await file.arrayBuffer());
      const { error } = await supabase.storage
        .from('productos')
        .upload(path, buffer, {
          contentType: file.type || 'image/jpeg',
          upsert: false,
        });
      if (error) throw error;

      const { data } = supabase.storage.from('productos').getPublicUrl(path);
      urls.push(data.publicUrl);
    }

    return NextResponse.json({ urls });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
