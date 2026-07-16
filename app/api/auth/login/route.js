// ============================================================
// API: INICIO DE SESIÓN DEL ADMINISTRADOR
// Compara las credenciales con las variables de entorno
// y crea la cookie de sesión.
// ============================================================
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { username, password } = await request.json();

  const user = process.env.ADMIN_USER || 'admin';
  const pass = process.env.ADMIN_PASSWORD || 'servisuca2024';

  if (username === user && password === pass) {
    const token = Buffer.from(`${user}:${pass}`).toString('base64');
    const response = NextResponse.json({ ok: true });
    response.cookies.set('servisuca_session', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 días
    });
    return response;
  }

  return NextResponse.json(
    { error: 'Usuario o contraseña incorrectos' },
    { status: 401 }
  );
}
