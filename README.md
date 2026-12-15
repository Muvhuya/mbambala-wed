# Lungile & Muvhuya’s wedding invitation

A local, mobile-first Next.js invitation for Saturday, 1 May 2027 in Tweefontein K. The app uses the supplied photographs, fonts and instrumental track. Opening the envelope starts the wedding music when the browser permits playback. Guests can pause or resume it on the cover.

## Local preview

Run these commands from `wedding-site` with Node.js 22.16 or later and npm.

```sh
npm ci
npm run setup
npm run dev
```

Open the loopback address printed by Next.js (normally http://127.0.0.1:3000). Setup creates a private random key in `.env.local` and initialises `data/wedding.sqlite`. Running setup again preserves both. To apply the versioned migration separately, run `npm run migrate`.

## Couple’s guest list

```sh
npm run guests -- summary
npm run guests -- export
npm run guests -- export wedding-guests.csv
```

The summary reports total, attending and declining guests. Exports go into the private `exports/` directory. Each CSV uses UTF-8, quotes and escapes cell contents, and prefixes potential spreadsheet formulas. An existing filename is never overwritten. Keep exports private.

One submission creates one guest record, including for guests sharing a number. The original browser keeps opaque reply references and a private HttpOnly edit cookie per reply. Guests can choose a saved reply, change it or reply for another guest. Clearing browser data or using another browser requires help from the couple. For retries the form retains a random submission key until confirmation. The server stores only a hash of the edit credential and checks the saved revision on edits. A declined response has no dietary data.

## Calendar invitations by email

Guests who accept can enter an optional email address for a calendar invitation. Each message includes the guest arrival in South African time and an attached calendar event. The email address is editable and appears in the private CSV. Declining clears the email and cancels any queued invitation. Unrelated edits and ordinary submission retries do not queue another message.

**Local review.** Submit a test acceptance with an email address, then open the generated `.eml` in `data/mail-preview/` with a mail app. This mailbox is private to the machine. If you customise the database path, the preview folder sits alongside it.

**Live delivery.** When ready, set `WEDDING_MAIL_MODE=smtp`, `WEDDING_MAIL_FROM` and your SMTP host, port and credentials in the server environment. Use a sender authorised by your mail provider. Port 465 uses implicit TLS and port 587 uses STARTTLS. Restart the app after changing configuration. The app attempts delivery after saving the RSVP. For resilience, run `npm run invites` periodically on the server to retry eligible pending invitations after mail outages or restarts. This command prints aggregate counts. Completed local previews are not resent when switching to SMTP.

## Content and design

Edit `lib/content.ts` for invitation wording, date, arrival, contact details, images, music, verified map URL and optional RSVP deadline. The calendar uses the same arrival instant and location as the page. To replace the illustrative portraits or reception photograph, put web-ready files into `public/images/` and update each photo’s path and alternative text in that module. Keep the three entries in opening portrait, ring detail and reception order. Recheck the desktop and mobile crops in `app/globals.css` when replacing the portrait. Font licences are in `public/fonts/`.

## Verification

```sh
npm run typecheck
npm test
npm run build
npm run test:browser
npm start
```

The browser suite uses installed Google Chrome, a production build and temporary SQLite databases and loopback ports 4181 and 4182. To use Playwright’s Chromium instead, run `npx playwright install chromium` then `WEDDING_TEST_BROWSER=chromium npm run test:browser`. Motion and layout screenshots covering seven viewport sizes are written under `test-results/`. The restart test stops and restarts a production server, then checks recovery from a failed database write. The storage test reopens the database in separate processes for the summary and CSV. Stop the dev server or choose a free port (for example `npm start -- -p 3100`) for a local production preview.

## Hosting and privacy

Use a Node server with HTTPS and a durable, access-controlled volume for SQLite and its WAL files. Set `WEDDING_DB` to the private path and `WEDDING_HTTPS=true` to enable Secure cookies. Provision a strong stable `WEDDING_SECRET` through the host’s secret store. Preserve the public request origin at the reverse proxy so same-origin POST checks work. The reply route enforces request-size limits, per-browser and aggregate rate limits, same-origin JSON requests and credential checks. Keep request bodies, cookies, exports and secrets out of logging.

An ephemeral or multi-instance filesystem cannot serve as durable shared SQLite storage. Use a single durable database volume or replace `server/storage.mjs` with a managed database adapter, and arrange private backups. Never place the database, configuration or exports under `public/`. Agree guest-data retention and deletion with the couple before hosting.

## Motion and editorial content

The welcome screen waits for a downward scroll, an upward swipe, or activation of **Open invitation**, then opens onto the cover. A short pull settles back. A longer pull releases the seal and draws out the letter. The welcome screen is silent until the guest opens the envelope. Paper sound follows scrolling through the invitation letter. The sound controls work independently of the wedding music; choose **Enable paper sound** when the browser requires a tap for audio. Refreshing returns to the welcome screen. Reduced-motion visits, fresh section links and browser history navigation go straight to the invitation. The header RSVP link and the envelope’s **RSVP on Luma** button open the event configured in `wedding.rsvpURL`. Guests who use **Reply directly to the couple** use the local RSVP form. The SQLite guest list and email queue cover direct replies only.

Edit `editorial` in `lib/content.ts` to change the story spreads, heritage text and closing. Story copy currently draws on the invitation letter. Add approved photographs to `public/images/`, then fill `attirePhotos` with objects containing `src`, `alt` and an optional `caption`. Set `venuePhoto` to an object with the same fields when the couple approves a venue image. Empty collections and the unset venue photograph stay off the page. The countdown uses the same arrival instant as the calendar invitation.

GSAP and ScrollTrigger coordinate the scroll sequences. Lenis shares the GSAP clock on desktop with a fine pointer. Touch scrolling and reduced-motion navigation use the browser. The responsive source map in the content module pairs the supplied photographs with their smaller derivatives.
