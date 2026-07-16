// ============================================================
// API ADMIN: EDITAR, CAMBIAR ESTADO Y ELIMINAR UN PRODUCTO
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

// GET /api/admin/products/[id] -> obtener un producto (para el formulario de edición)
export async function GET(request, { params }) {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', params.id)
      .single();
    if (error) throw error;
    return NextResponse.json({ product: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 404 });
  }
}

// PATCH /api/admin/products/[id] -> actualización parcial
// Se usa para el cambio rápido de estado con un solo toque
// y también para guardar la edición completa del producto.
export async function PATCH(request, { params }) {
  try {
    const body = await request.json();

    // Solo se aceptan los campos permitidos
    const allowed = [
      'name', 'description', 'category', 'condition', 'price',
      'status', 'brand', 'model', 'capacity', 'voltage', 'images',
    ];
    const updates = {};
    for (const field of allowed) {
      if (field in body) updates[field] = body[field];
    }
    if ('price' in updates) {
      updates.price = Math.max(0, parseInt(updates.price, 10) || 0);
    }
    if ('images' in updates) {
      updates.images = Array.isArray(updates.images) ? updates.images.slice(0, 6) : [];
    }
    updates.updated_at = new Date().toISOString();

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', params.id)
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ product: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// DELETE /api/admin/products/[id] -> eliminar producto y sus fotos
export async function DELETE(request, { params }) {
  try {
    const supabase = getSupabaseAdmin();

    // Primero se obtienen las URLs de las fotos para borrarlas del Storage
    const { data: product } = await supabase
      .from('products')
      .select('images')
      .eq('id', params.id)
      .single();

    const { error } = await supabase.from('products').delete().eq('id', params.id);
    if (error) throw error;

    // Borrado de fotos en Storage (si falla no es crítico, el producto ya se eliminó)
    if (product?.images?.length) {
      const paths = product.images
        .map((url) => url.split('/productos/').pop())
        .filter(Boolean);
      if (paths.length) {
        await supabase.storage.from('productos').remove(paths);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
