// ============================================================
// API: INICIO DE SESIÓN DEL ADMINISTRADOR
// Compara las credenciales con las variables de entorno
// y crea la cookie de sesión.
// ============================================================
import { NextResponse } from 'next/server';
import { sessionToken } from '@/lib/session';

export async function POST(request) {
  const { username, password } = await request.json();

  // Sin valores por defecto: si no hay credenciales configuradas,
  // nadie puede entrar al panel.
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;

  if (!user || !pass) {
    return NextResponse.json(
      {
        error:
          'El panel aún no está configurado. Define ADMIN_USER y ADMIN_PASSWORD en las variables de entorno.',
      },
      { status: 503 }
    );
  }

  if (username === user && password === pass) {
    const token = await sessionToken(user, pass);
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
