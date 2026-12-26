# Dynamic portfolio — setup and deployment

This is a separate working copy of shailesh1945/portfolio-main, based on commit 40f0a8b (branch feature/dynamic-portfolio). No remote push, Vercel deployment, Supabase account or production modifications were performed.

## 1. Preview locally

Use Node 22+ (tested on Node 24), npm and Git.

```bash
npm ci
npm run dev
```

Open http://localhost:5173 for the original portfolio design and migrated sample data. /admin shows a setup notice until a database is configured.

## 2. Create the backend

1. Open https://supabase.com/dashboard and create a new project. Keep the database password private.
2. In SQL Editor, open a new query, paste all of `supabase/schema.sql`, and run it once. Use a fresh project, not an existing database with conflicting table or bucket names.
3. Run `supabase/seed.sql` in a separate query **once**. It copies your original website content: 1 profile, 3 projects, 3 experience entries, 3 education entries, 6 categories, 35 skills and 4 social links. Certifications start empty. The original resume link is retained, and the original images remain in the repository. No credential or career data was invented.
4. In Authentication > Providers / sign-up settings, turn off public sign-ups. Under Authentication > Users, create your own email/password user (confirm the user if required). Copy the user UUID.
5. In SQL Editor, grant that exact account access by replacing the placeholder below with the UUID:
   ```sql
   INSERT INTO portfolio_private.admins (user_id)
   VALUES ('YOUR-AUTH-USER-UUID'::uuid);
   ```
   Never grant the authenticated role broad access to the private allowlist. To revoke an administrator, delete their UUID from that table.
6. In project Connect / Settings > API Keys, copy the project URL and **publishable** key (legacy anon key also works). Do not use the secret or service-role key in any VITE variable.

## 3. Connect React

Copy `.env.example` to `.env.local` and fill values:

```dotenv
VITE_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=YOUR-PUBLISHABLE-KEY
```

Restart Vite. The public site now reads Supabase, and no stale seed fallback is used if the database is down. Open /admin, log in with the created account, and edit content.

## 4. How to maintain content

- Profile & resume: edit names, roles, tagline, About paragraphs, contact details, profile picture, resume, code preview skills, globe icon slugs, copyright.
- Experience, education, projects, certifications, social links, skill categories and individual skills: create, edit, delete, reorder and publish/unpublish.
- New records start unpublished. Set Published before saving to display them. Skills must belong to a published category to display. Delete skills before deleting their category (the foreign key prevents cascading data loss).
- Lower sort-order numbers appear first. Ties are sorted by ID.
- Upload images (JPG/PNG/WebP/GIF) and resumes (PDF) up to 10 MB, then Save changes to link them from the profile or project. Existing external links are accepted. Public data is fetched when a visitor loads the website or returns focus to it.
- The storage bucket is intentionally public for recruiters to access files. **Never upload sensitive or private documents**. Draft database records are protected by RLS, but uploaded media URLs are public even before a record is published. Old/unlinked uploads remain in Storage until manually removed from the Supabase Storage dashboard. Removing a record does not delete its file automatically.
- The existing Web3Forms contact form is unchanged apart from an optional VITE_WEB3FORMS_ACCESS_KEY override. Changing the displayed email does not change the recipient configured in Web3Forms; update that service separately if needed.

## 5. Verify before deploying

```bash
npm run build
npm run preview
```

Local RLS tests (optional; use a local PostgreSQL-compatible WASM emulator, not a live project):
```bash
npm install --no-save --package-lock=false @electric-sql/pglite
node tests/rls.mjs
```

Check on your own Supabase project:
- In an incognito browser, public records display and drafts do not.
- /admin prompts for login; wrong password is rejected. An authenticated account not on the allowlist must be denied.
- Add a demo project as draft, reload public site, confirm absent; publish and reload, confirm visible; edit, reorder and delete it.
- Upload a test public PDF/image, save the URL, open it as a visitor, replace it and confirm the new URL works. Remove test assets from Storage.
- Verify desktop/mobile layout, existing animations and contact form. Verify /admin directly and after reload.
- Test public API access with the publishable key: writes must fail; non-admin authenticated writes must fail; admin writes should succeed. Test actual deployed Storage policies and Auth.

The SQL and seed passed local emulated PostgreSQL tests for anonymous reads, draft hiding (including skills under hidden categories), non-admin write denial, admin CRUD, and Storage policy boundaries. Production build passed. Hosted authentication, upload and deployment were not tested because no Supabase project or credentials were supplied. Browser visual tests were blocked by the available environment's missing executable. Original repository has ESLint warnings/errors; lint is not a production build gate.

## 6. Vercel preview only, then production when ready

Use the separate copy or copy the changed files into a new local branch of your original repository:
```bash
git switch -c feature/dynamic-portfolio
# Copy the modified files into this checkout, then:
git add .
git commit -m "Add dynamic Supabase portfolio and admin CMS"
git push -u origin feature/dynamic-portfolio
```
On Vercel, import or configure a preview deployment from that branch (not main). Use Vite preset, npm ci and npm run build, output dist. Set both VITE variables for the Preview environment; the existing vercel.json supports /admin reloads. Inspect preview first. Only merge to main or promote production when ready. Vite environment changes require an initial build, but the career updates do not require redeploying.

## Design decisions

The original public Tailwind/Framer Motion components are retained; a certification section renders only if published certifications exist. Skills use the original icon set with generic fallback icons. No Node/Express server is required. The profile is one public singleton; other tables have publication state and ordering. Supabase grants and RLS enforce write permissions independently of the frontend. Admin and public clients have separate session storage. This implementation uses password-based Auth with an explicit UUID allowlist rather than public signup. For stronger production protection, consider adding Supabase MFA and requiring an AAL2 session in the admin policies after initial setup.

Official documentation:
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/guides/storage/buckets/fundamentals
- https://supabase.com/docs/guides/auth
