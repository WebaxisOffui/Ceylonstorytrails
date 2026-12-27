# Ceylon Story Trails · Operations

The public repository holds the worker, the original map code, terrain generator, fonts, tests and deployment configuration. Staging and production each use a separate private R2 bucket, D1 database and Worker. Each Worker serves individual photos from its own bucket. The raw folder, enquiries, all secrets and customer data stay outside Git.

## Local development

With Node 24 or later, run `npm install`, `node scripts/get-media.mjs`, `npm test`, `npm run build`, then `npm run dev`. Open http://127.0.0.1:4371. The development server uses an in-memory SQLite test store. For a complete Worker simulation use Wrangler with local D1 migrations and media bindings. Use `node scripts/terrain.mjs` to regenerate the relief assets from the included coastline and publicly hosted Mapzen tiles.

## Owner

Open /admin on the appropriate domain. Use the private local .dev.vars file for staging or .dev.vars.production for production. Never paste a key into issues, GitHub, analytics, links or screenshots. Use the Cloudflare dashboard Worker secret ADMIN_TOKEN to rotate it. The owner session is held only in memory. Reloading signs out. Add Cloudflare Access and named accounts before granting team access.

Search enquiries by name or reference, select a status or export the filtered list. Keep exports private. The inbox is the contact channel until notifications are configured. New enquiries are requests only.

The content editor uses JSON. Preserve field names, stop coordinates, IDs and cross-references. Stop and tour photos use the gallery file ID without an extension. Upload photos under gallery, reorder them, save a draft before switching section, then publish all pending sections together. Removing an image from the gallery does not delete it from R2. SEO overrides map a canonical path to title and description. To revert, restore the prior content in the editor or restore from a D1 backup. Avoid editing in multiple tabs.

## Staging and migration

The first preview serves scripts and styles from the dist/ prefix in R2. Wrangler deployments use the static ASSETS binding for assets built into dist and the MEDIA R2 binding for photos. Use the WebAxis staging account with narrowly scoped tokens. Add CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN as GitHub Actions secrets. Run the staging workflow manually after enabling the workflow on the default branch, or use npm run deploy:staging. Use the initial migration on an empty database only. Existing staging schema is provisioned and migration SQL is idempotent. Keep secrets in Worker settings. Set TURNSTILE_SITE and TURNSTILE_SECRET together after creating a widget for the preview hostname. An optional NOTIFY_URL can point to a private HTTPS notification service receiving only the reference. No marketing analytics run by default.

Back up D1 privately before migrations. Check that the production Worker has the production DB, MEDIA and ADMIN_TOKEN bindings. Verify both the apex and www Worker custom domains, TLS, search verification TXT and all other required DNS records before completing the change of delegation. Check for a DS record with the registrar. An obsolete DS can cause DNS resolution failures. After activation, verify the canonical redirect with a query string, indexing headers, legacy paths, transfer prices at /private-sri-lanka-journeys#airport-rates, form delivery and Search Console. Roll back a bad release using a previous Worker version and its matching assets. Use D1 Time Travel if data restoration is necessary.

Keep PUBLIC_EMAIL_READY set to "false" until Email Routing is active, the destination is verified and delivery to the info address has been tested. Set the production variable to "true" in the deployment configuration and redeploy when the address is ready. Forwarding handles incoming mail only. Enquiries are stored separately in D1. Keep destination addresses, registrar transfer codes and DNS backups out of the public repository.

## Content and search inventory

The seven sitemap URLs checked on 26 December 2026 retain their original paths. The robots file pointed to /sitemap.xml. No analytics or Search Console property was verified. The design reference was used for visual research only.

| URL | Search intent and source |
| --- | --- |
| / | Private Sri Lanka tours and hosted trips |
| /private-sri-lanka-journeys | Custom itineraries and journey catalogue |
| /sri-lanka-travel-experiences | Heritage, hill country, culture, safari and beaches |
| /about-ceylon-story-trails | Host and Dubai tourism background |
| /why-choose-us | Private chauffeur, vehicle and published rate sheet |
| /contact-us | Host contact and enquiry form link |
| /traveller-reviews-and-experiences | Testimonials retained from previous site, pending independent verification |
| /destinations/* | Six location-specific tour and transfer questions |
| /tours/* | Individual private route options and safari rates |
| /travel-guide/* | Colombo to Sigiriya, hill country rail, Galle Fort |
| /faq | Duration, private drivers, costs and reservations |

Route stops and activity ideas are suggestions. Do not treat them as confirmed daily itineraries. The homepage six-stop route is an example for a tailor-made enquiry. No fabricated package prices, advanced payments or guaranteed sightings. No translated pages, rankings or review stars claimed.

## Checks

Local unit and integration checks cover page rendering, route links, duplicate titles, JSON-LD parsing, 404s, redirects, draft isolation, publication conflicts, input rejection, owner authentication and SQLite storage. Staging layout was checked in Chromium at 320, 375, 390, 428, 430, 768, 1024, 1280, 1440, 1920 and 2560 pixels. No horizontal overflow or overlapping stop labels in the initial view. The six markers loaded destination images and linked journeys. Reduced motion bypassed WebGL. Physical iPhone, Android and independent accessibility audits remain launch checks.

## Heritage galleries and destinations

The island is a six-stop journey. Additional detours live in `src/discovery.js` and appear in the directory, sitemap and planner. Their slugs are stable. Use a link such as `/plan-your-trip?place=yapahuwa` to carry a stop into the draft. Each route still needs confirmation from the operator.

Keep client originals outside Git. Run `node scripts/get-media.mjs` to restore the approved WebP copies and generate the smaller versions. If the local sources change, run `node scripts/thumbnails.mjs` again and upload both sizes to the staging media prefix. Keep generated dimensions in source control for layouts. The old group photograph is retired from both the Worker and the local server.

Before deploying the Worker, upload every JS and CSS file in the current build, including the split React and Three.js modules. Keep the previous chunks available for existing visitors. Confirm that the planner renders options, the island is interactive and the gallery loads its full-size images.

## Planner directory and photographic choices

The destination picker is available at /plan-your-trip?step=places. The six-stop island itinerary and full editorial destination pages remain separate. The directory in src/places.js groups suggestions by province, district and category. Names after a tilde are alternate search terms. Travellers can also request an unlisted stop. Treat every stop as a preference and confirm local access when preparing a route.

The editorial reference sites for this collection include [Sri Lanka Tourism](https://www.srilanka.travel/), [Northern Province Tourism](https://tourismnorth.lk/), [Wayamba Tourism](https://www.wayambatourism.lk/), [Sabaragamuwa Tourism](https://tourism.sg.gov.lk/) and [The Pekoe Trail](https://portal.thepekoetrail.org/).

The directory and stay cards use WebP copies in R2 named pick-<key>.webp. src/planner-media.js lists their Pexels source IDs and the public credits link to each original. The accommodation photographs illustrate broad styles. They do not indicate a relationship with a property, pricing or room availability. Use scripts/get-media.mjs to restore these files locally. After a rebuild, sync the new shared chunk before updating the planner entry point.

## Owner access and enquiry alerts

Keep ADMIN_TOKEN, OWNER_SLUG and ALERT_TO in the production Worker settings. The optional unlisted /owner/<slug> URL opens the same login as /admin. The URL is not a credential. Share the key separately. Never include it in a link or an email. Upload the current admin.js together with its matching JavaScript chunks when deploying via R2.

Apply migration 0002 before enabling the production OWNER_MAIL binding. The database queues references for new submissions. The scheduled handler checks every 15 minutes and sends a single test to the verified destination before releasing queued alerts. New submissions then attempt delivery immediately. A sent status records provider acceptance only. If a row remains in sending or failed, check delivery logs before manually resetting it to pending to avoid duplicates. Inbound forwarding and the public mail link have separate setup and verification steps.
