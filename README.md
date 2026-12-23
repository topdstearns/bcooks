# Bobby Stearns · Bcooks

This folder is a complete Next.js App Router project for Vercel. It includes the portfolio at `/`, the press archive at `/media`, and Bobby’s editing desk at `/studio`. The app needs Node 24 and npm. It has no dependency on the private preview runtime.

The launch configuration serves the portfolio from `lib/content` and directs all inquiries to @bobbycookskc on Instagram. Until storage and account settings are configured, the public site skips event tracking, hides the message form, and redirects studio requests to the homepage. Inbox delivery, photo uploads, analytics and editing require a configured database and administrator. If settings are missing, the private API returns HTTP 503. Configuring all three settings and applying the schema enables the inbox on the next deployment. A visitor only sees confirmation after the server has saved the inquiry. The inbox is on the website. It does not forward email.

## Prepare a private test deployment

1. Create a Neon PostgreSQL database or choose a dedicated test branch. Run the contents of [db/schema.sql](db/schema.sql) once in its SQL Editor. Select the same database and role when you copy the connection string. Use a regular Neon endpoint with a password and a hostname ending in `.neon.tech`. Pooled or direct connection strings are supported.
2. Generate the two independent secrets below locally. Paste them directly into the Vercel project's server-side environment settings for **Preview**. Store the password securely for the studio owner. Keep secrets out of source control, screenshots, issue trackers and browser code.
3. Set the three variables in the table. A new preview deployment picks up the changes. Use a separate branch and distinct secrets for production. A preview should never connect to an inbox containing real inquiries.
4. Import this folder as the project root, with the Next.js framework preset and the default output directory. Remove any older `dist` or static build overrides. The supplied `vercel.json` selects Next.js, `npm ci` and `npm run build`. Keep the preview protected while testing.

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

## Before publishing

- In the HTTPS preview, open `/studio`, sign in, edit one biography, save, refresh and verify the edit in a separate window. Add a test dish and photo. Confirm the image survives a reload. Undo test changes.
- Send a test inquiry from the public page. Confirm receipt in the studio inbox, mark it read and delete it. Verify sign-out blocks inbox access. Check the Activity tab and play the captioned Polly-Q film. The other two films stream from Ophelia’s and depend on its host.
- Confirm rights and credits for the downloadable photography, verify the links and check the mobile layout. The exported portfolio starts with the bundled editorial content. Changes, test messages and uploaded photographs inside the separate private preview are not automatically imported.
- Set up the production database, run `db/schema.sql` there, and set independent **Production** variables. Check that Vercel system environment variables are enabled. Deploy to the existing project, keeping the previous deployment available for rollback. Assign `www.bcooks.com` as the preferred hostname and direct the apex domain to it. Test a real round trip before announcing the inbox.
- The two public pages allow indexing only when `VERCEL_ENV` is `production` and the request host is `www.bcooks.com` or `bcooks.com`. Canonical URLs use `www.bcooks.com`. Other deployments request no indexing. The studio and API are excluded everywhere. Keep Vercel deployment protection enabled for nonpublic builds.

## Operating the site

- The studio manages plates, biographies, press, inquiries and activity. Changes use version checks. If another edit has been saved, export your changes before reloading. The published photo paths are public, so upload only portfolio images.
- The first save stores the full editorial collection. Later bundled content updates do not overwrite an existing database edition. To update the PDFs, video, contact card, career timeline or recipes, replace the corresponding files in `public` or `lib/content`, test and redeploy.
- Sessions expire after eight hours and sign-out revokes the current session in the database. Eight failed sign-ins block that visitor for the remainder of the current 15-minute window. Inquiry submissions are capped at five per visitor in the same interval. Temporary counters and expired sessions are cleared during subsequent activity. The app stores aggregate action counts, not a visitor history.
- The studio displays the newest 400 inquiries. Delete messages no longer needed. Keep database backups in Neon and export editorial content before major changes. Uploaded JPEGs are held in the `photos` table and remain there after a dish is removed. Review old images and storage usage periodically. Restoring an earlier application deployment does not restore a database snapshot.
- If the database is unreachable, public pages fall back to the packaged edition. The studio reports an error. Check the Neon branch, role permissions, schema and environment-variable scope. Never paste the connection string into a support request.

[Neon connection guide](https://neon.com/docs/get-started/connect-neon) · [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json) · [Vercel request headers](https://vercel.com/docs/headers/request-headers)
