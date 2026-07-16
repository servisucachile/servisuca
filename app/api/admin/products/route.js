// ============================================================
// API ADMIN: LISTAR Y CREAR PRODUCTOS
// Protegida por el middleware (requiere sesión de administrador).
// Usa la clave service_role, solo disponible en el servidor.
// ============================================================
import { NextResponse } from 'next/server';
import { getSupabaseAdmin } from '@/lib/supabaseAdmin';

// GET /api/admin/products -> lista completa (incluye vendidos)
export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return NextResponse.json({ products: data });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

// POST /api/admin/products -> crear producto nuevo
export async function POST(request) {
  try {
    const body = await request.json();

    // Validación de campos obligatorios
    if (!body.name || !body.category || body.price == null) {
      return NextResponse.json(
        { error: 'Faltan campos obligatorios: nombre, categoría y precio' },
        { status: 400 }
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from('products')
      .insert({
        name: body.name,
        description: body.description || '',
        category: body.category,
        condition: body.condition === 'new' ? 'new' : 'refurbished',
        price: Math.max(0, parseInt(body.price, 10) || 0),
        status: body.status === 'reserved' ? 'reserved' : 'available',
        brand: body.brand || null,
        model: body.model || null,
        capacity: body.capacity || null,
        voltage: body.voltage || null,
        images: Array.isArray(body.images) ? body.images.slice(0, 6) : [],
      })
      .select()
      .single();
    if (error) throw error;
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
