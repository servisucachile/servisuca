// ============================================================
// API ADMIN: SUBIDA DE FOTOS A SUPABASE STORAGE
// Recibe archivos desde el formulario del panel y devuelve
// las URLs públicas para guardarlas en el producto.
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

export const runtime = 'nodejs';

// El servidor solo admite envíos de hasta 4,5 MB. Las fotos se reducen
// en el navegador antes de llegar aquí (ver lib/imagen.js); este límite
// es la última red de seguridad, con un mensaje entendible.
const MAX_BYTES = 4 * 1024 * 1024;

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

    const pesado = files.find((f) => f.size > MAX_BYTES);
    if (pesado) {
      const mb = (pesado.size / 1024 / 1024).toFixed(1).replace('.', ',');
      return NextResponse.json(
        {
          error: `La foto "${pesado.name || 'sin nombre'}" pesa ${mb} MB y el máximo es 4 MB. Vuelve a elegirla para que se reduzca automáticamente.`,
        },
        { status: 400 }
      );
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
