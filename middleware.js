// ============================================================
// MIDDLEWARE DE PROTECCIÓN
// Bloquea el acceso a /admin y /api/admin si no hay sesión válida.
// La sesión es una cookie que se crea al iniciar sesión en /admin/login.
// ============================================================
import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // La página de login siempre es accesible
  if (pathname.startsWith('/admin/login')) {
    return NextResponse.next();
  }

  // Credenciales definidas en las variables de entorno
  const user = process.env.ADMIN_USER || 'admin';
  const pass = process.env.ADMIN_PASSWORD || 'servisuca2024';
  const expectedToken = btoa(`${user}:${pass}`);

  const sessionToken = request.cookies.get('servisuca_session')?.value;

  if (sessionToken === expectedToken) {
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
