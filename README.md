# Bobby Stearns · Bcooks V3.1

This folder is a complete Next.js App Router project for Vercel. It includes the portfolio at `/`, the illustrated Kitchen Notes at `/notes`, the press archive at `/media`, and Bobby’s editing desk at `/studio`. The app needs Node 24 and npm. It has no dependency on the private preview runtime.

The launch configuration serves the portfolio from `lib/content` and directs all inquiries to @bobbycookskc on Instagram. Until storage and account settings are configured, the public site skips event tracking, hides the message form, and redirects studio requests to the homepage. Inbox delivery, photo uploads, analytics and editing require a configured database and administrator. If settings are missing, the private API returns HTTP 503. Configuring all three settings and applying the schema enables the inbox on the next deployment. A visitor only sees confirmation after the server has saved the inquiry. The inbox is on the website. It does not forward email.

## Default Vercel setup

Import this directory as a Next.js application using Node 24. Keep the default output directory and remove earlier static build overrides. The included `vercel.json` defines install and build commands. Leave the database and studio variables unset for Instagram inquiries. Use a protected preview deployment to check the pages before promoting a build to the existing project. Keep the previous deployment available for rollback.

- The production sitemap includes `/`, `/notes` and `/media`. Indexing and canonical URLs are enabled for the two production domains only. Each page includes a dedicated 1200 × 630 social preview. The canonical host is `www.bcooks.com`.
- The opening portrait is a full 4 × 5 still from Bobby’s kitchen footage. Swipe across the photo or use the arrows to see all three portraits. The home and media link previews use the same opening photo. Check that the first photo shows the entire frame when changing the cover.
- Open the cover photograph of the dish and try Next, Previous, swipe, Escape and Copy plate link. The default plate link is `/#plate/charred-octopus`. Each fragment comes from the dish title. Check bookmarks if a title changes.
- Visit `/notes#cake`, `/notes#tomatoes`, `/notes#mustard`, `/notes#ribs` and `/notes#burger`. Test the four tabs and seven burger layers with touch and arrow keys. Download the five 5 × 7 inch cards from the notes page or the media room. Each card contains links to its sources.
- The full Polly-Q film, its five chapters and English captions are bundled. The three pairing buttons play it from 13.03, 36.79 and 51.19 seconds. The silent portrait stops offscreen and honors reduced motion and data saving where the browser supports those preferences. The two third-party broadcasts stream directly from Ophelia’s. They have a local alternative if the host fails, and no additional caption tracks.
- Try `/media?q=KMBC#archive`, then clear filters and download the full brief. The 30 entries are a mix of interviews, recipes, television, events and other coverage. Publisher links and access can change. Inclusion does not imply endorsement. Obtain permission for reuse of photography or television footage from the rights holder.
- Portfolio content comes from `lib/content`. The illustrated narratives, ingredient captions and film timings are in `app/Notes.tsx`, `app/Burger.tsx` and `app/Features.tsx`. Check the links at the end of the stories when updating them. The downloadable PDFs and social preview artwork are separate static assets. Refresh them when copy changes.
- The printable cards, press materials and contact details use Bobby’s established public addresses. While testing the private build these links will still lead to the existing public website and Instagram.
- The wordmark and portrait use original portfolio material. Local typefaces include Anton, DM Sans, Caveat, IBM Plex Mono and Cormorant Garamond. License files are in `public/fonts`.

## Optional studio and inbox

The following setup is only for a separate, database-enabled edition. Enabling this feature changes the public inquiry buttons to a stored form.

1. Create a Neon PostgreSQL database or choose a dedicated test branch. Run the contents of [db/schema.sql](db/schema.sql) once in its SQL Editor. Select the same database and role when you copy the connection string. Use a regular Neon endpoint with a password and a hostname ending in `.neon.tech`. Pooled or direct connection strings are supported.
2. Generate the two independent secrets below locally. Paste them directly into the Vercel project's server-side environment settings for **Preview**. Store the password securely for the studio owner. Keep secrets out of source control, screenshots, issue trackers and browser code.
3. Set the three variables in the table. A new preview deployment picks up the changes. Use a separate branch and distinct secrets for production. A preview should never connect to an inbox containing real inquiries.
4. Verify the protected preview and studio before adding production settings.

| Server variable | Value |
| --- | --- |
| `DATABASE_URL` | The complete Neon PostgreSQL connection string with its database name, role, password and SSL options. |
| `BCOOKS_STUDIO_PASSWORD` | The random URL-safe password from the first command below. This is the only value entered into the sign-in form. |
| `BCOOKS_SESSION_SECRET` | The 64 hexadecimal characters from the second command. This signs the administrator session. |

Generate the studio password locally.

```sh
node -p "require('node:crypto').randomBytes(32).toString('base64url')"
```

Generate an independent session secret.

```sh
node -p "require('node:crypto').randomBytes(32).toString('hex')"
```

Do not prefix these names with `NEXT_PUBLIC_`. The included `.env.example` has empty fields. For local development, copy it to `.env.local` and use a disposable branch. Production and preview sign-in use HTTPS. Studio cookies are Secure, HTTP-only and same-site. Replacing either secret and redeploying invalidates old sessions on that deployment.

## Run the project and its tests

From this folder, use Node 24 and npm.

```sh
npm ci
npm test
npm run typecheck
npm run build
npm run smoke
```

Use `npm run dev` for local editing or `npm start` after a build. The API tests exercise the server handler with generated test settings and an in-memory SQLite substitute for Neon's HTTP transport. The smoke test runs the production build on loopback and checks indexing, canonical URLs, media, fallback behavior and redirects with database settings cleared. Neither test performs a real Neon transaction.

## Checks for a database-enabled deployment

- In the HTTPS preview, open `/studio`, sign in, edit one biography, save, refresh and verify the edit in a separate window. Add a test dish and photo. Confirm the image survives a reload. Undo test changes.
- Send a test inquiry from the public page. Confirm receipt in the studio inbox, mark it read and delete it. Verify sign-out blocks inbox access. Check the Activity tab and play the captioned Polly-Q film. The other two films stream from Ophelia’s and depend on its host.
- Confirm rights and credits for the downloadable photography, verify the links and check the mobile layout. The exported portfolio starts with the bundled editorial content. Changes, test messages and uploaded photographs inside the separate private preview are not automatically imported.
- Set up the production database, run `db/schema.sql` there, and set independent **Production** variables. Check that Vercel system environment variables are enabled. Deploy to the existing project, keeping the previous deployment available for rollback. Assign `www.bcooks.com` as the preferred hostname and direct the apex domain to it. Test a real round trip before announcing the inbox.
- The three public pages allow indexing only when `VERCEL_ENV` is `production` and the request host is `www.bcooks.com` or `bcooks.com`. Canonical URLs use `www.bcooks.com`. Other deployments request no indexing. The studio and API are excluded everywhere. Keep Vercel deployment protection enabled for nonpublic builds.

## Operating the site

- The studio manages plates, biographies, press, inquiries and activity. Changes use version checks. If another edit has been saved, export your changes before reloading. The published photo paths are public, so upload only portfolio images.
- The first save stores the full editorial collection. Later bundled content updates do not overwrite an existing database edition. To update the PDFs, video, contact card, career timeline or recipes, replace the corresponding files in `public` or `lib/content`, test and redeploy.
- Sessions expire after eight hours and sign-out revokes the current session in the database. Eight failed sign-ins block that visitor for the remainder of the current 15-minute window. Inquiry submissions are capped at five per visitor in the same interval. Temporary counters and expired sessions are cleared during subsequent activity. The app stores aggregate action counts.
- The studio displays the newest 400 inquiries. Delete messages no longer needed. Keep database backups in Neon and export editorial content before major changes. Uploaded JPEGs are held in the `photos` table and remain there after a dish is removed. Review old images and storage usage periodically. Restoring an earlier application deployment does not restore a database snapshot.
- If the database is unreachable, public pages fall back to the packaged edition. The studio reports an error. Check the Neon branch, role permissions, schema and environment-variable scope. Never paste the connection string into a support request.

[Neon connection guide](https://neon.com/docs/get-started/connect-neon) · [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Vercel request headers](https://vercel.com/docs/headers/request-headers)
