# AYURA Colombo

A bilingual static website. Everything in dist is ready to serve from the root of a domain. No database, external fonts, credentials or npm install are needed.

## Run locally

With Python 3 installed, open a terminal in this extracted folder and run

```sh
bash start.sh
```

Visit http://127.0.0.1:4173/ and use English or සිංහල beside the menu to change languages. The switch keeps the current page and the corresponding home section. A fresh visit to the default homepage uses the last language you selected in this browser when local storage is available. Direct links to translated pages still work independently. Use PORT=4100 bash start.sh if another preview is already running. Press Ctrl+C to stop it. Opening the HTML files by double click bypasses the site's routes and modules.

## Editing

- Edit the massage names, images, timing and family membership in src/catalog.mjs. The timing entries are the general display, women's and men's durations in minutes. An unknown entry is an invitation to ask about availability.
- Edit the shared page templates in src/build.mjs. The Sinhala content and search text are in src/sinhala.json. Its numeric keys match paragraphs from the supplied Sinhala manuscript. Use a single detail page for knee massage in both Nadi and Washpa.
- Edit styles in dist/site.css. Update the responsive stage in dist/motion.js. The stop distances are measured in viewport heights. Short or zoomed screens that cannot hold a complete scene switch to natural scrolling. Reduced-motion mode also uses normal flow and a still Roots illustration.
- Shared controls and forms live in dist/main.js. dist/assets contains the original local artwork, optimized photos, Sinhala and Latin fonts, and the looping WebP converted from the original Roots GIF. Keep these files in place when rebuilding.

Regenerate HTML after changing templates or content. Use Node.js 18 or newer.

```sh
node src/build.mjs
node src/check.mjs
```

To produce absolute canonical, alternate and social image URLs and an XML sitemap, set SITE_URL to the final origin when building. Example for a domain under your control

```sh
SITE_URL=https://example.com node src/build.mjs
node src/check.mjs
```

Serve dist at the domain root with directory indexes. Verify opening hours, treatment durations and coverage with the team before a public launch.

## Integrations

All contact actions are local previews. The guide opens curated links from the catalogue. The WhatsApp action copies an unsent draft or selects it for manual copying. The two forms let a visitor review an example receipt. Enter only fictional information for testing.

The three entry points are in dist/integrations.js. Replace the WhatsApp adapter with the verified business click-to-chat destination and a URL-encoded draft. Update the placeholder text and CTA behavior when enabling it. The guide receives a group, locale and current page. Replace the group selection with the approved assistant UI when its service is available. Keep API secrets server-side.

For real forms, implement the server endpoints separately. Validate the request and consent server-side. Replace illustrative slots with availability in Asia/Colombo. The submit adapter expects a successful response containing a reference. Update the local-only copy, consent and privacy information before enabling live sends. A submitted request still requires confirmation by the business.

## Review

Check both language routes at desktop and mobile widths. Scroll down through Roots, Mission, Vision, the lotus, the four groups, visit steps and FAQ. Scroll back up quickly. Try the menu with Escape, follow every category, switch time filters and compare the detail pages. Check the footer, both assistant panels and the local form steps. Repeat with reduced motion. Keep a copy of the last verified release for rollback.

### Mobile release checks

The pinned sequence uses the visible viewport for layout and keeps its scroll distances stable while the browser toolbar moves. When there is less room, the site first reduces spacing. Landscape phones, enlarged text that does not fit and reduced motion use regular document flow so the content stays accessible. A short vertical swipe can advance one screen inside the pinned area. The treatment groups also have previous and next buttons. The footer starts after the floating support shortcuts leave the screen.

From the repository root, run `npm run build`, `npm test` and `npm run test:mobile`. The optional browser test needs Playwright available to Node and Chrome installed, or `CHROME_BIN` pointing to Chromium. It starts a local server and checks both languages with touch input. It never sends a message or a form.

Before release, repeat the Sinhala 360 × 780 to 360 × 730 resize with the last treatment open. Only the current list should be visible. Rotate and return, then check the two support shortcuts, the language switch, the visit actions and the FAQ. Compare the deployed English and Sinhala routes with the commit under review. If a release regresses, revert the affected commit on the production branch and verify the replacement deployment.
