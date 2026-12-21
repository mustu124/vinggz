-- =====================================================================
-- Vinggz website: initial schema
-- Run once in the Supabase SQL editor (or with `supabase db push`).
-- No seed data and no admin email are stored here.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Admin allowlist (no customer accounts exist)
-- ---------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
-- No public policies on admins: nobody can read or write it through the API.
-- is_admin() below reads it with security definer rights.

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------
-- Content tables
-- ---------------------------------------------------------------------
create table if not exists public.artworks (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  medium text,               -- e.g. "Mixed media on canvas"
  dimensions text,           -- e.g. "90 x 120 cm"
  year int,
  short_description text,
  story text,                -- longer artist note
  cover_image text not null,
  gallery_images text[] default '{}',
  is_featured boolean default false,
  is_published boolean default true,
  sort_order int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.instagram_posts (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  caption text,
  post_url text,
  sort_order int default 0,
  is_visible boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.press_mentions (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('press','exhibition','award','feature')),
  title text not null,
  outlet text,
  url text,
  published_on date,
  logo_image text,
  sort_order int default 0,
  is_visible boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.site_content (
  key text primary key,      -- 'hero', 'about', 'contact', 'homepage_featured', 'social', 'press_kit'
  value jsonb not null,
  updated_at timestamptz default now()
);

create index if not exists artworks_sort_idx on public.artworks (sort_order, created_at desc);
create index if not exists instagram_posts_sort_idx on public.instagram_posts (sort_order, created_at desc);
create index if not exists press_mentions_date_idx on public.press_mentions (published_on desc nulls last);

-- ---------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists artworks_set_updated_at on public.artworks;
create trigger artworks_set_updated_at
  before update on public.artworks
  for each row execute function public.set_updated_at();

drop trigger if exists site_content_set_updated_at on public.site_content;
create trigger site_content_set_updated_at
  before update on public.site_content
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------
alter table public.artworks        enable row level security;
alter table public.instagram_posts enable row level security;
alter table public.press_mentions  enable row level security;
alter table public.site_content    enable row level security;

-- artworks ------------------------------------------------------------
drop policy if exists "artworks public read" on public.artworks;
create policy "artworks public read" on public.artworks
  for select to anon, authenticated
  using (is_published = true or public.is_admin());

drop policy if exists "artworks admin insert" on public.artworks;
create policy "artworks admin insert" on public.artworks
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "artworks admin update" on public.artworks;
create policy "artworks admin update" on public.artworks
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "artworks admin delete" on public.artworks;
create policy "artworks admin delete" on public.artworks
  for delete to authenticated
  using (public.is_admin());

-- instagram_posts -----------------------------------------------------
drop policy if exists "instagram public read" on public.instagram_posts;
create policy "instagram public read" on public.instagram_posts
  for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "instagram admin insert" on public.instagram_posts;
create policy "instagram admin insert" on public.instagram_posts
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "instagram admin update" on public.instagram_posts;
create policy "instagram admin update" on public.instagram_posts
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "instagram admin delete" on public.instagram_posts;
create policy "instagram admin delete" on public.instagram_posts
  for delete to authenticated
  using (public.is_admin());

-- press_mentions ------------------------------------------------------
drop policy if exists "press public read" on public.press_mentions;
create policy "press public read" on public.press_mentions
  for select to anon, authenticated
  using (is_visible = true or public.is_admin());

drop policy if exists "press admin insert" on public.press_mentions;
create policy "press admin insert" on public.press_mentions
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "press admin update" on public.press_mentions;
create policy "press admin update" on public.press_mentions
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "press admin delete" on public.press_mentions;
create policy "press admin delete" on public.press_mentions
  for delete to authenticated
  using (public.is_admin());

-- site_content --------------------------------------------------------
drop policy if exists "site content public read" on public.site_content;
create policy "site content public read" on public.site_content
  for select to anon, authenticated
  using (true);

drop policy if exists "site content admin insert" on public.site_content;
create policy "site content admin insert" on public.site_content
  for insert to authenticated
  with check (public.is_admin());

drop policy if exists "site content admin update" on public.site_content;
create policy "site content admin update" on public.site_content
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "site content admin delete" on public.site_content;
create policy "site content admin delete" on public.site_content
  for delete to authenticated
  using (public.is_admin());

-- ---------------------------------------------------------------------
-- Table privileges
-- Newer Supabase projects no longer grant the API roles access to new
-- tables automatically. RLS policies still decide which rows each role sees.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;

grant select on public.artworks, public.instagram_posts, public.press_mentions, public.site_content
  to anon, authenticated;

grant insert, update, delete on public.artworks, public.instagram_posts, public.press_mentions, public.site_content
  to authenticated;

grant all on public.admins, public.artworks, public.instagram_posts, public.press_mentions, public.site_content
  to service_role;

-- admins stays unreadable for anon/authenticated: is_admin() is security definer.
grant execute on function public.is_admin() to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Storage: public 'artworks' bucket, admin-only writes
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('artworks', 'artworks', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "artworks bucket public read" on storage.objects;
create policy "artworks bucket public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'artworks');

drop policy if exists "artworks bucket admin insert" on storage.objects;
create policy "artworks bucket admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'artworks' and public.is_admin());

drop policy if exists "artworks bucket admin update" on storage.objects;
create policy "artworks bucket admin update" on storage.objects
  for update to authenticated
  using (bucket_id = 'artworks' and public.is_admin())
  with check (bucket_id = 'artworks' and public.is_admin());

drop policy if exists "artworks bucket admin delete" on storage.objects;
create policy "artworks bucket admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'artworks' and public.is_admin());
