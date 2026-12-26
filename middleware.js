// ============================================================
// MIDDLEWARE DE PROTECCIÓN
// Bloquea el acceso a /admin y /api/admin si no hay sesión válida.
// La sesión es una cookie que se crea al iniciar sesión en /admin/login.
// ============================================================
import { NextResponse } from 'next/server';
import { sessionToken } from '@/lib/session';

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // La página de login siempre es accesible
  if (pathname.startsWith('/admin/login')) {
    return NextResponse.next();
  }

  // Credenciales definidas en las variables de entorno.
  // No hay valores por defecto a propósito: si no están configuradas,
  // el panel queda cerrado en vez de quedar abierto con una clave conocida.
  const user = process.env.ADMIN_USER;
  const pass = process.env.ADMIN_PASSWORD;

  if (!user || !pass) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { error: 'El panel no está configurado (faltan ADMIN_USER y ADMIN_PASSWORD)' },
        { status: 503 }
      );
    }
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = '/admin/login';
    return NextResponse.redirect(loginUrl);
  }

  const expectedToken = await sessionToken(user, pass);

  const cookieToken = request.cookies.get('servisuca_session')?.value;

  if (cookieToken === expectedToken) {
    return NextResponse.next(); // sesión válida, dejar pasar
  }

  // Sin sesión: las APIs devuelven error, las páginas redirigen al login
  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'No autorizado' }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = '/admin/login';
  return NextResponse.redirect(loginUrl);
}

// Solo se aplica a las rutas del panel de administración
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
