-- ============================================================
-- ESQUEMA DE BASE DE DATOS - SERVISUCA
-- Pega TODO este archivo en: Supabase > SQL Editor > New Query
-- y presiona "Run". Solo hay que hacerlo una vez.
-- ============================================================

-- Tabla de productos
create table if not exists products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null,
  condition text not null default 'refurbished' check (condition in ('new', 'refurbished')),
  price integer not null default 0,
  status text not null default 'available' check (status in ('available', 'reserved', 'sold')),
  brand text,
  model text,
  capacity text,
  voltage text,
  images text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Tabla de configuración (clave / valor)
create table if not exists settings (
  key text primary key,
  value text not null
);

-- Número de WhatsApp inicial (editable desde el panel de administración)
insert into settings (key, value)
values ('whatsapp_number', '+56972299218')
on conflict (key) do nothing;

-- ============================================================
-- SEGURIDAD (RLS)
-- El catálogo público solo puede LEER.
-- Las escrituras se hacen desde el servidor con la clave
-- service_role, que ignora estas restricciones.
-- ============================================================
alter table products enable row level security;
alter table settings enable row level security;

drop policy if exists "lectura publica de productos" on products;
create policy "lectura publica de productos"
  on products for select
  using (true);

drop policy if exists "lectura publica de configuracion" on settings;
create policy "lectura publica de configuracion"
  on settings for select
  using (true);

-- ============================================================
-- STORAGE: bucket público para las fotos de productos
-- ============================================================
insert into storage.buckets (id, name, public)
values ('productos', 'productos', true)
on conflict (id) do nothing;

drop policy if exists "lectura publica de fotos" on storage.objects;
create policy "lectura publica de fotos"
  on storage.objects for select
  using (bucket_id = 'productos');
