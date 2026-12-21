-- =====================================================================
-- Vinggz website: optional seed of the studio's 14 works
-- Generated from src/lib/data/catalog.ts. Images are served from
-- /public/images/works, so no Storage upload is needed.
--
-- Run it in the Supabase SQL editor AFTER 001_init.sql and 002_grants.sql
-- if you want to manage these works in /admin (rename, edit, reorder, hide).
-- Until the artworks table has rows, the website shows the same catalogue
-- from the code. Safe to run twice: existing slugs are skipped.
-- =====================================================================

insert into public.artworks
  (slug, title, medium, year, short_description, cover_image, gallery_images, is_featured, is_published, sort_order)
values
  ('ocean-geode', 'Ocean Geode', 'Resin, crystals and calligraphy on panel', 2022, 'Deep blue resin poured in rings like a cut geode, edged in crystal, with calligraphy at its heart.', '/images/works/ocean-geode.webp', '{}'::text[], true, true, 0),
  ('pressed-botanical-series', 'Pressed Botanical Series', 'Pressed flowers in framed resin', 2025, 'Wild flowers and leaves held in clear resin, each panel framed in warm oak.', '/images/works/pressed-botanical-series.webp', array['/images/works/pressed-botanical-series-2.webp', '/images/works/pressed-botanical-series-3.webp']::text[], true, true, 10),
  ('crimson-figure', 'Crimson Figure', 'Acrylic and line work on canvas', 2026, 'A single figure in deep crimson, drawn in one confident gesture against a pale ground.', '/images/works/crimson-figure.webp', '{}'::text[], true, true, 20),
  ('pearl-geode', 'Pearl Geode', 'Resin, crystals and calligraphy', 2024, 'Pearl-white resin with a free, organic edge, circled by rings of calligraphy.', '/images/works/pearl-geode.webp', array['/images/works/pearl-geode-2.webp']::text[], true, true, 30),
  ('floral-resin-tabletop-duo', 'Floral Resin Tabletop Duo', 'Pressed flowers in resin on a stone base', null, 'A round table top filled with pressed blossoms, set on a deep green column base.', '/images/works/floral-resin-tabletop-duo.webp', '{}'::text[], true, true, 40),
  ('ember-horizon', 'Ember Horizon', 'Acrylic on canvas', 2026, 'A horizon of fire and blush light breaking over a cool, rolling sea.', '/images/works/ember-horizon.webp', '{}'::text[], true, true, 50),
  ('aqua-calligraphy', 'Aqua Calligraphy', 'Resin and Arabic calligraphy on canvas', 2023, 'Calligraphy in burnished gold, set over sweeping currents of aqua and white resin.', '/images/works/aqua-calligraphy.webp', '{}'::text[], false, true, 60),
  ('rose-geode-mirror', 'Rose Geode Mirror', 'Resin and crystals around a mirror', 2025, 'A mirror framed in blush and gold resin, its edge shaped like the inside of a stone.', '/images/works/rose-geode-mirror.webp', '{}'::text[], false, true, 70),
  ('olive-grid', 'Olive Grid', 'Textured mixed media on canvas', 2026, 'Raised squares of olive and stone, arranged in a quiet, tactile rhythm.', '/images/works/olive-grid.webp', '{}'::text[], false, true, 80),
  ('terracotta-line', 'Terracotta Line', 'Textured acrylic on canvas', 2025, 'Terracotta, black and chalk white, joined by a single wandering line.', '/images/works/terracotta-line.webp', '{}'::text[], false, true, 90),
  ('quiet-texture', 'Quiet Texture', 'Textured mixed media, framed', 2026, 'Layers of plaster-like texture in soft neutrals, made to be seen in raking light.', '/images/works/quiet-texture.webp', '{}'::text[], false, true, 100),
  ('botanical-coffee-table', 'Botanical Coffee Table', 'Pressed botanicals in resin, metal legs', 2022, 'A low table with ferns and leaves suspended in clear resin.', '/images/works/botanical-coffee-table.webp', '{}'::text[], false, true, 110),
  ('geode-plaque-collection', 'Geode Plaque Collection', 'Resin, crystals and calligraphy', 2024, 'A set of small round geode plaques in blues, greens and white, shown on easels.', '/images/works/geode-plaque-collection.webp', '{}'::text[], false, true, 120),
  ('depend-only-on-god', 'Depend Only on God', 'Resin and lettering on a wooden board', 2023, 'A wooden board with a resin wave at its foot and a saying of Imam Ali (a.s.).', '/images/works/depend-only-on-god.webp', '{}'::text[], false, true, 130)
on conflict (slug) do nothing;
