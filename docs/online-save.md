# Saving: file export/import and the optional online save

## Save file (no server)

Profile → **Your save**:

- **Export save** downloads `literary-kingdoms-save-YYYY-MM-DD.json`. The file holds the version 1 save, unchanged.
- **Import save** reads such a file.
  - The file is checked first. A broken, foreign or newer file is refused with "Nothing was changed".
  - The player then sees both saves (level, XP, sentences, story progress) and chooses **Replace** or **Cancel**.
  - Before replacing, the old save is copied to `literary-kingdoms-v1-backup` on the device.

## Online save (Supabase, optional)

- **Without sign-in:** the game works exactly as before. The save on the device is always kept and is the offline backup.
- **Sign-in options:** an email sign-in link, or Google. A short privacy notice comes first; it links to the full privacy page, `public/privacy.html` (served at `/privacy.html`).
- **Research consent:** a separate opt-in, off by default, that can be changed in Profile.
- **What is stored:** the save (`saves`), a profile row with the research-consent flag (`profiles`), and translation suggestions for Master Aria's letters (`translation_suggestions`). Sign-in data is kept by Supabase Auth.
- **Schema:** `supabase/schema.sql` creates the tables and the row-level security policies. Each player can read and write only their own rows.
- **Deleting an account:** Profile → "Delete my account" (with a confirm step) calls the database function `delete_my_account()`. It removes the player's sign-in account, save, suggestions and profile. The save on the device stays. The function only ever acts on the signed-in player who calls it.
- **Load size:** the Supabase library is loaded only when a player signs in or already has a session. Players who never sign in do not download it.

### Sync rule

1. **No online save yet:** this device's save goes online.
2. **Only one side changed since the last sync:** the changed side wins.
3. **Both changed:** the newest save wins, unless the two differ a lot (a different level, different story progress, or 100+ XP apart). In that case the player chooses "This device" or "Online save".
4. **New player:** a player who has not finished the tutorial always takes the online save.
5. **Before replacing:** whenever the online save replaces this device's save, the old one is kept as a backup on the device.

Changes go online about 3 seconds after they happen. The game also checks again when the tab comes back into view and when the device comes back online. While offline, play continues and the status line says the progress is safe on this device.

### Keys

The Supabase URL and anon key are read at build time from two Netlify environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

They are never committed (see `.env.example`). The anon key is public by design; row-level security protects the data. Without the two variables the online features are hidden.

### Set-up (once)

1. **Create the project.** On supabase.com choose New project. Name it `literary-kingdoms` and pick the region **Northeast Asia (Seoul)**. Keep the database password somewhere safe.
2. **Create the tables.** Open SQL Editor → New query, paste all of `supabase/schema.sql`, and press Run.
3. **Set the addresses.** In Authentication → URL Configuration:
   - Site URL: `https://sparkling-pixie-2897f0.netlify.app`
   - Redirect URLs: add `https://sparkling-pixie-2897f0.netlify.app/**` and `https://deploy-preview-*--sparkling-pixie-2897f0.netlify.app/**`
4. **Turn on email sign-in.** In Authentication → Sign In / Providers, make sure Email is on. Sign-in links work by default.
5. **Turn on Google sign-in.**
   1. In the Google Cloud Console, go to APIs & Services → Credentials → Create credentials → OAuth client ID → Web application.
   2. Add the callback URL that Supabase shows on its Google provider page (`https://<project>.supabase.co/auth/v1/callback`) as an authorized redirect URI.
   3. Copy the Client ID and Client secret into Supabase's Google provider page and save. Enter them only there, never in chat.
6. **Connect Netlify.** In Supabase, open Project Settings → API and copy the Project URL and the anon public key. Then in Netlify:
   1. Go to Site configuration → Environment variables and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
   2. Go to Deploys → Trigger deploy → Clear cache and deploy site.

### Updating the database

`supabase/schema.sql` is safe to run again. After this branch adds a change (such as `delete_my_account`), open SQL Editor → New query, paste the whole file again and press Run.

### Sign-in emails (own email service)

Supabase's built-in sender allows only a few sign-in emails per hour and is meant for testing. Before real players use email sign-in, connect an email service. Until then email sign-in works as it is; if the limit is reached, players see "Too many sign-in emails were sent just now. Please try again in a while, or continue with Google."

Two ways, both free at this size:

- **A. A dedicated project Gmail (no domain needed; simplest).**
  1. Create the project Gmail, turn on 2-Step Verification, then create an App password (Google Account → Security → App passwords).
  2. In Supabase: Authentication → Emails → SMTP Settings → Enable custom SMTP.
     - Host `smtp.gmail.com`, port `465`
     - Username: the project Gmail; password: the App password
     - Sender email: the project Gmail; sender name: `Literary Kingdoms`
  3. Gmail sends up to about 500 emails a day. Fine for a class or a pilot.
- **B. An email-delivery service (Resend, Brevo or similar).** Better for many players, but it needs a domain you own (for example `literarykingdoms.org`) to send from. Create the account, verify the domain, then enter the host, port, username and password the service gives you in the same SMTP Settings page.

Then:

1. Authentication → Rate Limits: raise "emails per hour" (for example to 100).
2. Authentication → Emails → Templates: paste `supabase/email-templates/magic-link.html` into both **Magic Link** and **Confirm signup**. Subject: `Your Literary Kingdoms sign-in link`.
3. Send yourself a sign-in link from the game to check it arrives.

Enter passwords only in Supabase, never in chat or in the repository.

### Contact email

`public/privacy.html` has a placeholder, `[project contact email — to be added]`, in its Contact section. Replace the span with `<a href="mailto:ADDRESS">ADDRESS</a>` when the address is chosen, and use the same address as the user support email on Google's consent screen.

### Publishing Google sign-in

Google keeps the app in "Testing" (only listed test users can sign in) until the Branding page has a home page and a privacy policy link. After this branch is merged and deployed, in Google Auth Platform → Branding:

- Application home page: `https://sparkling-pixie-2897f0.netlify.app`
- Application privacy policy link: `https://sparkling-pixie-2897f0.netlify.app/privacy.html`
- Authorized domains: add `sparkling-pixie-2897f0.netlify.app` (keep the Supabase domain)

Save, then Audience → Publish app.
