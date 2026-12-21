# Vinggz: artist website

Portfolio site for the mixed-media artist Vinggz. It is not a shop: there are no prices, cart or customer accounts. Every artwork has an **Enquire Now** button that opens WhatsApp with a pre-filled message. Only the artist signs in, at `/admin`.

**Stack:** Next.js 16 (App Router, TypeScript), Tailwind CSS 4, Framer Motion, Lenis, Supabase (Postgres, Storage, Auth via `@supabase/ssr`), deployed on Vercel.

## Run locally

```bash
cp .env.example .env.local   # then fill in the values
npm install
npm run dev                  # http://localhost:3000
```

Set up the database first: see [supabase/README.md](supabase/README.md). Deployment: see [DEPLOY.md](DEPLOY.md).

## Where things are

| Path | What it is |
|---|---|
| `src/app/(site)/` | Public pages: home, works, work detail, about, instagram, press, contact |
| `src/app/admin/` | Admin: `login/` (public) and `(panel)/` (protected), plus server actions in `actions/` |
| `src/proxy.ts` | Next 16 "proxy" (formerly middleware): refreshes the session and guards `/admin` |
| `src/lib/data/` | Public read functions (cached, return `[]`/`{}` instead of throwing) |
| `src/lib/supabase/` | Browser, server, public (cookie-free) and secret-key clients |
| `src/components/ui/` | Design system: Button, Container, SectionTitle, Divider, Wing, Wordmark |
| `src/app/globals.css` | Design tokens (Tailwind 4 `@theme`) and utilities: `.label`, `.hairline`, `.grain`, `.silver-glow` |
| `supabase/migrations/` | SQL schema, RLS policies, storage bucket, grants |

## Notes on choices

- **Tailwind 4** has no `tailwind.config.js`; the theme lives in `globals.css` under `@theme`.
- **Caching:** Next 16's Cache Components are switched off. Public pages use `revalidate = 60` and a cookie-free Supabase client whose requests carry the `content` cache tag. Admin writes call `updateTag("content")` and `revalidatePath`, so edits show immediately.
- **Images:** artwork images are uploaded through the admin panel to the public `artworks` bucket, resized in the browser to 2400px on the long edge and saved as WebP (or JPEG) at 0.85 quality.
- **No Instagram API:** posts are added by hand in the admin panel.
