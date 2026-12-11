# Locum GNC — Recruitment CRM

A modern replacement for the legacy PHP CRM in `web_cms`. Built with Next.js 16,
React 19, PostgreSQL (Neon) and the existing GoDaddy SMTP mailbox.

The CRM covers the same ground as the old system:

| Legacy module | New module |
| --- | --- |
| `job_applications.php` | Applications — accept, reject, reopen, search, audit |
| `members_list.php` | Clients & registrations |
| `jobs_info.php` | Vacancies (draft / open / closed) |
| `products_cat.php` | Job categories |
| `locations.php` | Locations |
| `positions.php` | Position types |
| `refer.php` | Referrals |
| `testinomial.php` | Testimonials |
| `contents.php` | Page content (professionals / organisations) |
| `admin` table | Team accounts with roles |

Decisions made in the new app are kept with a timestamp and reason instead of
deleting the row, so there is a permanent audit trail.

---

## Run locally

```bash
npm install
cp .env.example .env.local   # Windows: copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>.

**Without `DATABASE_URL`** the app runs in demo mode with sample data. Sign in
with `admin` / `locum2026`. Changes are in memory and disappear on restart.

### Connect Neon

1. Create a project at <https://neon.tech> (EU region is best for UK users).
2. Copy the pooled connection string into `DATABASE_URL` in `.env.local`.
3. Generate a session secret:

   ```bash
   node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
   ```

   Put it in `SESSION_SECRET`.
4. Create the tables and first administrator:

   ```bash
   npm run db:schema
   npm run db:seed
   ```

   `ADMIN_EMAIL`, `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env.local` control
   the first account. Change the password after signing in.

---

## Import the old MySQL data

The importer copies, and keeps re-runnable:

- `admin` → `users` (old password hashes still work and are upgraded to scrypt on
  first sign-in)
- `award_area` → `taxonomy` (job categories, locations, positions)
- `data` → `jobs`
- `register` → `applications` (`apply`, `register`, `client`)
- `accepted_applications` / `rejected_applications` → `applications.status`
- `refer` → `referrals`
- `testno` → `testimonials`

Test against a copy of the live database first, never the live one:

```bash
# .env.local
MYSQL_HOST=...
MYSQL_USER=...
MYSQL_PASSWORD=...
MYSQL_DATABASE=locumgnc_db
LEGACY_ASSET_BASE=https://www.locumgnc.co.uk/web_cms/

npm run db:import
```

Every row keeps its legacy id (`legacy_id` / `legacy_source`), so the import can
be run again on cutover night without creating duplicates. CV and image paths
are rewritten to absolute URLs using `LEGACY_ASSET_BASE`.

After the import, check counts in the CRM, then run it once more right before
switching DNS.

---

## Email

Acceptance and rejection emails use the same mailbox as the public site:

```env
SMTP_HOST=p3plzcpnl505415.prod.phx3.secureserver.net
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=website@locumgnc.co.uk
SMTP_PASSWORD=...
MAIL_FROM="Locum GNC <website@locumgnc.co.uk>"
MAIL_APPLICATIONS_TO=applications@locumgnc.co.uk
MAIL_REPLY_TO=info@locumgnc.co.uk
```

If SMTP is not configured, emails are logged to the server console and the CRM
continues to work — useful for staging.

On staging, the internal notification still goes to the team, but the email to
the candidate is skipped unless `MAIL_TO_CANDIDATES=true`. It turns on
automatically when `APP_URL` is `https://admin.locumgnc.co.uk`, so a test
application can never email a real person.

The old CRM sent acceptance mail to `applications@locumgnc.com`; this app
defaults to the `.co.uk` address. Confirm which inbox the team actually reads.

---

## Deploy to the GoDaddy cPanel server

The public site and CRM live on the same server (`107.180.119.189`), so the main
domain can be switched later without a DNS change.

1. In cPanel, open **Setup Node.js App** and create an application:
   - Node.js version: 20 or newer
   - Application root: `locum-crm`
   - Application URL: `admin.locumgnc.co.uk`
   - Startup file: leave default, then set the start command to
     `npm run start` (the app uses `output: "standalone"`).
2. Upload the repository (Git deploy or a zip of the project without
   `node_modules` / `.next`).
3. Add the environment variables from `.env.example` in the Node.js App panel.
   At minimum: `DATABASE_URL`, `SESSION_SECRET`, `APP_URL`,
   `SMTP_PASSWORD`.
4. Run `npm install` and `npm run build` from the panel's "Run JS script" tool,
   then restart the application.
5. Visit the application URL and sign in.

Staging first, on a test domain, then point the real domain at the app once the
old data has been imported and checked.

### Files and CVs

New CVs are written by the public website to the shared folder set in
`CV_UPLOAD_DIR`. On GoDaddy that must be an absolute path **outside**
`public_html`, for example `/home/USER/locum-data/cvs`. The CRM reads the same
folder and serves files only through its authenticated `/cv/...` route, so a CV
is never publicly downloadable.

Imported CVs keep pointing at the old server (`LEGACY_ASSET_BASE`) until the
legacy site is retired. Before switching off the old site, copy only the CV/PDF
files — **not** `web_cms/images` as a whole. That folder contains uploaded PHP
shells and must be treated as compromised.

The public website needs the same `DATABASE_URL` and `CV_UPLOAD_DIR` values in
its own Node.js app, plus `PUBLIC_SITE_URL` in the CRM so the "Public view" link
opens the right vacancy page.

---

## Security notes

- All pages require a signed, HTTP-only session cookie.
- Passwords use scrypt; imported legacy hashes are upgraded on first sign-in.
- Every query is parameterised.
- Responses set CSP, HSTS (production), `X-Frame-Options: DENY` and
  `X-Content-Type-Options: nosniff`.
- The CRM is marked `noindex, nofollow`.
- Rotate the cPanel API token used during setup once deployment is finished.

---

## Project layout

```
db/schema.sql              Postgres schema (Neon)
scripts/apply-schema.mjs   npm run db:schema
scripts/seed.mjs           npm run db:seed
scripts/import-mysql.mjs   npm run db:import
src/app/(app)/             authenticated CRM pages
src/app/login/             sign-in
src/components/            shell, tables, forms, editor
src/lib/repo.ts            all data access (demo fallback + Postgres)
src/lib/mail.ts            acceptance / rejection email
```
