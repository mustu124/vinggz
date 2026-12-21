-- =====================================================================
-- Vinggz website: table privileges
-- Run this if 001_init.sql was applied before it contained the grants
-- (symptom: "permission denied for table artworks" from the API).
-- Safe to run more than once.
-- =====================================================================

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
