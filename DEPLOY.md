# Deploying the Vinggz website

This is a manual deployment on Vercel. No Vercel token, team ID, project ID or secret is stored in this repository: every value is entered by hand in the Vercel and Supabase dashboards.

Before you start, have these ready:

- a GitHub account,
- a Vercel account (sign in with GitHub),
- the Supabase project (see `supabase/README.md`),
- the WhatsApp number that receives enquiries, in international format, digits only (for example `919876543210`).

## a. Push the repository to GitHub

1. On GitHub, create a new **private** repository, for example `vinggz-art`. Do not add a README or .gitignore.
2. In this folder, run:

   ```bash
   git add .
   git commit -m "Vinggz website"
   git branch -M main
   git remote add origin https://github.com/YOUR-ACCOUNT/vinggz-art.git
   git push -u origin main
   ```

3. On GitHub, check that `.env.local` is **not** in the file list. It is ignored by `.gitignore` and must never be pushed.

## b. Import the project in Vercel

1. In Vercel, click **Add New > Project**.
2. Import the `vinggz-art` repository.
3. Framework preset: **Next.js**. Leave the build and output settings at their defaults.
4. Do not deploy yet: open **Environment Variables** first (next step).

## c. Add the environment variables

In **Project Settings > Environment Variables**, add every variable from `.env.example` by hand. The values come from Supabase and your WhatsApp and Instagram details.

| Name | Where the value comes from | Environments |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase > Project Settings > API Keys > Project URL | Production, Preview, Development |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase > API Keys > Publishable key (`sb_publishable_...`) | Production, Preview, Development |
| `SUPABASE_SECRET_KEY` | Supabase > API Keys > Secret key (`sb_secret_...`) | **Production and Preview only.** Mark it **Sensitive**. |
| `NEXT_PUBLIC_ARTIST_NAME` | `Vinggz` | All |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Your number, digits only, with country code | All |
| `NEXT_PUBLIC_WHATSAPP_DEFAULT_MESSAGE` | Enquiry text. `{title}` is replaced by the artwork title | All |
| `NEXT_PUBLIC_INSTAGRAM_HANDLE` | Your handle without `@` | All |
| `NEXT_PUBLIC_INSTAGRAM_URL` | `https://www.instagram.com/your-handle/` | All |
| `NEXT_PUBLIC_SITE_URL` | Optional. Your final domain, for example `https://vinggz.com` | Production |

`SUPABASE_SECRET_KEY` has no `NEXT_PUBLIC_` prefix, so it is never sent to the browser. It is only read in server actions (`src/lib/supabase/admin.ts` is marked `server-only`).

## d. Prepare Supabase (before the first visit to /admin)

Follow `supabase/README.md`:

1. Run `supabase/migrations/001_init.sql` in the SQL editor.
2. If the tables were created earlier by an older version of the migration, also run `supabase/migrations/002_grants.sql`. Symptom when it is missing: the admin panel says "permission denied for table artworks".
3. Create the admin user in **Authentication > Users > Add user** (email and password, auto-confirm).
4. Copy that user's UID and add it to the `admins` table with the query in `supabase/README.md`.

## e. Deploy, then set the Supabase URLs

1. In Vercel, click **Deploy** and wait for the build to finish.
2. Copy the production domain (for example `vinggz-art.vercel.app`, or your own domain once connected).
3. In Supabase, open **Authentication > URL Configuration**:
   - **Site URL**: `https://your-domain`
   - **Redirect URLs**: add `https://your-domain/**`
4. If you set `NEXT_PUBLIC_SITE_URL`, make sure it matches the domain, then redeploy (**Deployments > … > Redeploy**).

## f. Check the live site

- Open the homepage. With no content yet, you should see "Coming soon" frames, "New posts coming soon" and the press placeholder. Nothing should look broken.
- Click **Enquire on WhatsApp**: WhatsApp opens with your number and the general message.

## g. Sign in and add the first works

1. Go to `https://your-domain/admin/login` and sign in with the admin user.
2. **Artworks > Add artwork**: enter the title, upload the cover image, add details, then **Create artwork**.
3. Open the artwork on the website and press **Enquire Now**: the WhatsApp message should contain the artwork title.
4. Fill **Site Content** (hero, about, social, contact), then add Instagram posts and press entries.

Changes appear on the website straight after saving. Pages also refresh from the database every 60 seconds.

## Updating later

Push to `main` and Vercel redeploys automatically. Content changes made in `/admin` need no redeploy.
