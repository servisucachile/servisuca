// ============================================================
// CLIENTE PÚBLICO DE SUPABASE (solo lectura, usa la clave anon)
// Se usa en el catálogo público.
// ============================================================
import { createClient } from '@supabase/supabase-js';
import { DEFAULT_WHATSAPP } from './constants';

export function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null; // permite que la app cargue aunque falte configurar Supabase
  return createClient(url, key, { auth: { persistSession: false } });
}

// Trae todos los productos del catálogo (devuelve null si no se pudo consultar)
export async function fetchProducts() {
  try {
    const supabase = getSupabase();
    if (!supabase) return null;
    const { data, error } = await supabase.from('products').select('*');
    if (error) throw error;
    return data || [];
  } catch (err) {
    console.error('Error al cargar productos:', err.message);
    return null;
  }
}

// Trae el número de WhatsApp configurado (con respaldo por defecto)
export async function fetchWhatsappNumber() {
  try {
    const supabase = getSupabase();
    if (!supabase) return DEFAULT_WHATSAPP;
    const { data, error } = await supabase
      .from('settings')
      .select('value')
      .eq('key', 'whatsapp_number')
      .single();
    if (error) throw error;
    return data?.value || DEFAULT_WHATSAPP;
  } catch (err) {
    return DEFAULT_WHATSAPP;
  }
}
