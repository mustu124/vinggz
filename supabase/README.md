# Supabase setup for the Vinggz website

Do these steps once, before anyone visits `/admin`. They need about ten minutes. No secret key or admin email is stored in this repository.

## 1. Create the project

1. Go to <https://supabase.com/dashboard> and click **New project**.
2. Choose a name (for example `vinggz`), a strong database password and the region closest to your visitors.
3. Wait until the project has finished provisioning.
4. Open **Project Settings > API Keys** and copy these three values into `.env.local` (never into a tracked file):
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - Publishable key (`sb_publishable_...`) → `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
   - Secret key (`sb_secret_...`) → `SUPABASE_SECRET_KEY` (server only, never prefix it with `NEXT_PUBLIC_`)

## 2. Run the migration

1. Open **SQL Editor > New query**.
2. Paste the whole content of `supabase/migrations/001_init.sql`.
3. Click **Run**. It should finish with "Success. No rows returned".

The migration can safely be run again: it uses `if not exists`, `drop policy if exists` and `on conflict`.

## 3. Create the admin user

1. Open **Authentication > Users**.
2. Click **Add user > Create new user**.
3. Enter the artist's email and a strong password. Tick **Auto Confirm User**.
4. Click **Create user**.
5. Click the new user in the list and copy its **User UID** (a value like `3f1c...-....`).

## 4. Grant admin rights

Open **SQL Editor > New query** and run this, with the UID you copied in place of the placeholder:

```sql
insert into public.admins (user_id)
values ('PASTE-THE-USER-UID-HERE');
```

Check it worked:

```sql
select * from public.admins;
```

Only users listed in `admins` can sign in to `/admin`. Anyone else who signs in is signed out straight away with "Not authorised".

To remove admin rights later:

```sql
delete from public.admins where user_id = 'PASTE-THE-USER-UID-HERE';
```

## 5. Check the storage bucket

1. Open **Storage**. A bucket named **artworks** should be listed with the **Public** badge.
2. Open **Storage > Policies**. Under `objects` you should see four policies whose names start with `artworks bucket`: public read, and admin insert, update and delete.

Uploaded files are stored under these paths:

| Content | Path |
|---|---|
| Artwork images | `artworks/{slug}/{timestamp}-{filename}` |
| Instagram posts | `instagram/{timestamp}-{filename}` |
| Press logos | `press/{timestamp}-{filename}` |
| Portrait, press kit | `site/{timestamp}-{filename}` |

## 6. Auth URL settings (when you deploy)

In **Authentication > URL Configuration**, set **Site URL** to your live domain (for example `https://vinggz.com`) and add it to **Redirect URLs**. For local work, also add `http://localhost:3000`.

## Password reset

There is no public "forgot password" link. To change the admin password, open **Authentication > Users**, click the user, then choose **Send password recovery** or set a new password.
