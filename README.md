# SERVISUCA — Catálogo de Equipamiento Gastronómico

Aplicación web para **SERVISUCA - Servicios y Suministro Carruyo**: catálogo público de equipos gastronómicos (nuevos y reacondicionados) con contacto directo por WhatsApp, y panel de administración para gestionar el inventario desde el celular.

**Stack:** Next.js + Tailwind CSS + Supabase (base de datos y fotos) + Vercel (hosting gratuito).

---

## 🚀 Puesta en marcha (paso a paso)

### Paso 1: Crear el proyecto en Supabase

1. Entra a [supabase.com](https://supabase.com) y crea una cuenta gratis (puedes usar tu cuenta de Google).
2. Presiona **"New project"**:
   - **Name:** `servisuca`
   - **Database Password:** inventa una contraseña y guárdala (no la vas a necesitar a diario).
   - **Region:** elige *South America (São Paulo)* para mejor velocidad desde Chile.
3. Espera 1-2 minutos a que el proyecto se cree.

### Paso 2: Crear las tablas y el almacenamiento de fotos

1. En el menú lateral de Supabase, entra a **SQL Editor**.
2. Abre el archivo [`supabase/schema.sql`](supabase/schema.sql) de este proyecto, copia **todo** su contenido y pégalo en el editor.
3. Presiona **"Run"**. Debe decir "Success".

Esto crea:
- La tabla `products` (los productos del catálogo)
- La tabla `settings` con el número de WhatsApp inicial (+56972299218)
- El bucket público `productos` para las fotos

> Si el bucket no aparece en **Storage**, créalo a mano: Storage → New bucket → nombre `productos` → marcar **"Public bucket"**.

### Paso 3: Copiar las claves de Supabase

1. En Supabase, entra a **Project Settings** (engranaje) → **API**.
2. Vas a necesitar estos 3 valores:
   - **Project URL** (ej: `https://abcdefgh.supabase.co`)
   - **anon public** key
   - **service_role** key (⚠️ esta es secreta, no la compartas)

### Paso 4: Configurar las variables de entorno

**Para probar en tu computador:**

1. Copia el archivo `.env.example` y renómbralo a `.env.local`.
2. Rellena los valores de Supabase del paso anterior.
3. Instala y ejecuta:

```bash
npm install
npm run dev
```

4. Abre [http://localhost:3000](http://localhost:3000)

### Paso 5: Subir a Vercel (hosting gratuito)

1. Sube este proyecto a un repositorio de **GitHub** (privado está bien).
2. Entra a [vercel.com](https://vercel.com), crea una cuenta con tu GitHub e importa el repositorio (**Add New → Project**).
3. Antes de presionar Deploy, abre la sección **Environment Variables** y agrega las 5 variables (los mismos valores de tu `.env.local`):

| Variable | Valor |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | La URL de tu proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | La clave `anon public` |
| `SUPABASE_SERVICE_ROLE_KEY` | La clave `service_role` |
| `ADMIN_USER` | `admin` (o el que prefieras) |
| `ADMIN_PASSWORD` | `servisuca2024` (¡cámbiala!) |

4. Presiona **Deploy**. En ~2 minutos tendrás tu catálogo en línea con una URL tipo `servisuca.vercel.app`.

---

## 🛠️ Cómo usar el panel de administración

1. Entra a `https://tu-sitio.vercel.app/admin`
2. Inicia sesión (por defecto: usuario `admin`, contraseña `servisuca2024`).

### Agregar un producto
- Botón **"+ Agregar producto"** → completa nombre, descripción, categoría, condición, precio y hasta **6 fotos** desde tu celular (con vista previa antes de guardar). La ficha técnica (marca, modelo, capacidad, voltaje) es opcional.

### Cambiar el estado de un producto (lo más frecuente)
- En la lista de productos, cada uno tiene 3 botones: **Disponible / Reservado / Vendido**. Un toque y listo — el catálogo público se actualiza al instante.
- Los vendidos y reservados aparecen al final del catálogo, apagados: eso muestra a los clientes que hay rotación real y refuerza la urgencia.

### Editar o eliminar
- **Editar** abre el formulario completo (puedes quitar o agregar fotos).
- **Eliminar** pide confirmación y borra también las fotos.

### Cambiar el número de WhatsApp
- **Ajustes** → escribe el nuevo número con código de país → **Guardar**. Todos los botones del catálogo lo usan de inmediato, sin tocar código.

### Cambiar usuario y contraseña del panel
- En Vercel: **Settings → Environment Variables** → edita `ADMIN_USER` y `ADMIN_PASSWORD` → vuelve a desplegar (Deployments → ⋯ → Redeploy).

---

## 📁 Estructura del proyecto

```
app/
  page.js                  → Catálogo público
  producto/[slug]/         → Página individual de producto
  admin/                   → Panel de administración (protegido)
  api/admin/               → APIs del panel (productos, fotos, ajustes)
  api/auth/                → Login / logout del administrador
components/                → Componentes visuales reutilizables
lib/                       → Conexión a Supabase, utilidades, constantes
supabase/schema.sql        → Script para crear la base de datos
middleware.js              → Protección de las rutas /admin
```

## ❓ Problemas frecuentes

- **"No aparecen los productos"** → revisa que las variables `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY` estén bien copiadas y que ejecutaste el `schema.sql`.
- **"Error al subir fotos"** → revisa que exista el bucket `productos` en Storage (público) y que `SUPABASE_SERVICE_ROLE_KEY` esté configurada.
- **"No puedo entrar al admin"** → las credenciales son las de `ADMIN_USER` / `ADMIN_PASSWORD` en las variables de entorno. Tras cambiarlas en Vercel hay que redesplegar.
