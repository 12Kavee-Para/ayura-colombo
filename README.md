# AYURA Colombo

The active English and Sinhala website is in [AYURA](AYURA/README.md). The two language choices sit beside Menu on every page. Each points to the same page in the other language.

Run these commands from the repository root with Node.js 22.16 or newer.

```sh
npm run build
npm start
```

Open http://127.0.0.1:4173/ or http://127.0.0.1:4173/si/#vision. Run `node src/check.mjs` for the bilingual site checks. Vercel serves `AYURA/dist`. Update the files inside `AYURA/` when importing a newer bilingual ZIP.

The bilingual contact form, WhatsApp drafts and assistant remain local previews. The previous site and its local request service are available through `npm run start:legacy`. The instructions below apply to that older version.

## Previous English site

The website has a home page, five treatment pages, Our Story and Contact Us. It uses the supplied AYURA lotus, project photographs and two additional AI-generated treatment illustrations. The scenes illustrate the services and do not identify a real employee or premises.

## Install or upgrade to 1.4.1

Use Node.js 22.16 or newer and unzip. Save the release ZIP in Downloads. These commands work in Bash and Dash.

```sh
cd "$HOME/Downloads" &&
folder=$(mktemp -d "$HOME/Downloads/ayura-1.4.1.XXXXXX") &&
unzip -q ayurveda-v1.4.1.zip -d "$folder" &&
dash "$folder/start-ayura.sh"
```

The launcher installs or updates `$HOME/projects/ayurveda`. Use `AYURA_DIR=/absolute/path dash "$folder/start-ayura.sh"` for another location. It verifies the local files and starts the prebuilt site on loopback, beginning at port 4175. Open the new address printed by the server. Press Ctrl+C to stop it. Run the launcher again from the same extracted directory to restart.

Open the address ending in `/#roots` to see the change. The section fills the current viewport below the fixed header. It grows when zoomed text needs extra room. The 2720 × 1530 illustration is the default. Select Play for the original 640 × 360 animated version. Stop returns to the sharp still.

The launcher copies the supplied GIF to `dist/assets/roots-motion.gif` only if the destination is absent. This optional local file is outside the release manifest. The Node server checks for it at startup. The offline generator checks for it when creating the HTML. Without the GIF, the HD artwork stays visible and the playback button stays hidden.

Keep the extracted folder. The release contains a Git bundle, a launcher and the source with prebuilt pages. The updater recognises official 1.2.0, 1.3.0 and 1.4.0 files, including mixtures of those versions. For a dry run, use `node "$folder/ayurveda/update.mjs" --check "$HOME/projects/ayurveda"`. It checks all affected paths before changing them, backs up changed files beside the installation and stops on unfamiliar edits. The booking inbox and `src/clinic.json` remain in place. Check your changes separately if a customised site has diverged.

Stop the server before rollback. Run `node "$folder/ayurveda/update.mjs" --restore /absolute/path/to/printed-backup "$HOME/projects/ayurveda"`. The backup records exactly which files existed before the update. Use `node update.mjs --verify` inside the untouched release to check its SHA-256 manifest. See [SUPPORTIVE-PROCESSES.md](SUPPORTIVE-PROCESSES.md) for maintenance and evidence.

## Navigation and artwork

The header and drawer show the lotus alongside the original name, English motto and Sinhala writing. They use two CSS windows on the same dist/assets/ayura.jpg artwork so the lettering needs no font substitution. The shared footer displays the green and gold lotus on ivory, then the gold Ayura wordmark in the forest. The local SVG plays one turn on entering view and has a static reduced-motion alternative. Light lettering gives the artwork contrast over photography. The original file remains unchanged.

Every page shares the menu in build.mjs. The drawer links to all five treatments, Our Story, Contact and the appointment form. Set the clinic’s verified WhatsApp number with country code in src/clinic.json and rebuild to show the WhatsApp action. The new row summaries live in each treatment’s intro field.

## Page motion and routing

- Home opens with the photograph, then Our Roots, Mission, Vision, five treatments and the consultation steps. `src/sections.mjs` builds the treatment panels and footer. The palette lives at the top of `dist/assets/styles.css`.
- Our Roots follows the hero in normal document flow. Choosing the Roots link plays a short two-step fade. Page changes retain the longer native fade.
- `dist/assets/transitions.js` runs `sectionTransition01` on the adjacent home blocks. Mission reveals behind the Roots block, with 145 px of travel. Vision moves 300 px as the treatment list covers it. At 768 px and below the reveal loses its offset and Vision pins. Set `data-st-01` to `reveal`, `parallax` or `pin` on a sibling of the corresponding neighbor. Optional `data-st-y`, `data-st-opacity` and `data-st-overlay` set distance, shading and color. Pin ignores distance. To change defaults edit `DEFAULT_CONFIG`.
- `dist/assets/main.js` sets up the header, drawer and footer once, then calls `pageTransition01(document, initPage)`. On marked same-origin links, it prefetches HTML, swaps one `main[data-fade-page]` and updates metadata, history, focus and the active menu item. Each visit starts at the top or a fragment. Leaving a page aborts its listeners and reverts GSAP triggers and media queries. The header has its own still layer.
- Only Home, Our Story and the five treatment pages participate. Contact and booking keep their own form and scheduling scripts on full loads. The 404, downloads and external links also use normal browser navigation. The standalone review file uses embedded pages and hash links. For HTTP navigation and a test inbox, use the Node server.
- All five names appear first. Scrolling then moves from Abhyanga to Mukha Lepa. A tap or click holds a choice so the visitor can reach its booking and enquiry links. Arrow keys, Home and End change the selection. The photo and name open the full page. Below 761 px the detail appears beneath the list. The arrow uses CSS. The three massage and oil photos use 2048 × 1536 originals. Swedana and Mukha Lepa display separate halves of one 1774 × 887 source without another lossy encoding.

## Open the project

Use Node.js 22.16 or newer. The prebuilt pages and local scripts are in `dist/`. Running the server needs no package download.

For development, run `npm ci --offline --ignore-scripts` from the project folder. The lockfile points to `src/gsap-3.15.1-browser.tgz`, a local package containing the two official GreenSock browser builds used here and a package manifest. The build copies these files to `dist/assets/`. Their original license headers are retained. No CDN is needed. Review the [GSAP license](https://gsap.com/standard-license/) when updating.

```sh
cd /home/yora/projects/ayurveda
npm run start:legacy
```

Open [the local site](http://127.0.0.1:4173/). The server only listens on this computer. Press Ctrl+C when finished. Use `PORT=4180 npm run start:legacy` to select another local port.

To review without Node, open `dist/index.html` in a browser. You can also run `npm run preview:offline` to generate a self-contained `AYURA.html` for review on a phone or laptop. Offline requests download to the guest’s device and never reach the inbox. Do not publish the offline review file as the website.

## Update the business details first

The supplied homepage description mentions certified care and a life free from pain. Obtain evidence of certification and review the outcome wording with the clinic before publication. No credential has been added to the staff profile.

`src/clinic.json` is the common business record. Edit only the values you can verify. Blank fields stay out of navigation, contact details and structured data.

| Field | What to verify |
| --- | --- |
| domain | `ayura.lk` is a proposed hostname based on the logo. Confirm ownership before linking it to a public deployment. Do not include a protocol or trailing slash. |
| street and postcode | Use the exact street, postcode and Colombo location in the business listing. |
| phone and whatsapp | Use complete numbers with +94 and the country-code format for click-to-call and WhatsApp. |
| email | Use a tested, monitored inbox. The suggested address hello@ayura.lk has not been verified. |
| social | Enter the five official HTTPS profile URLs, leaving unknown pages empty. |
| therapist | Enter name, formal qualification, institute, registration, years of experience and founding year only after checking documents and obtaining permission. |
| hours | Daily 9 am to 7 pm is from the brief. If these change, update openingHours in build.mjs and the opening and closing minutes in dist/assets/schedule.js as well. |

`src/content.mjs` contains the five treatments, oils and other ingredients, session lengths, alt text and gallery order. `build.mjs` generates all eight pages and search files. The editable stylesheet, JavaScript and compressed images are in `dist/assets/`. Keep that folder when rebuilding. The main asset files are the source for static delivery. No network font service is needed.

After edits, run the following commands and restart the local server.

```sh
npm run build:legacy
npm test
npm run preview:offline
```

The standard tests use the actual HTTP handler with in-memory requests and an isolated temporary inbox. They check page links, metadata, images, dates, form validation, duplicate handling, storage, and 404 responses without needing a network connection.

## Request handling

On the Node server, guests select a treatment or ask for help, review their details and consent before sending. A successful request receives a reference. Staff must confirm the appointment with the guest. There is no real-time calendar, automatic email, social posting or WhatsApp messaging.

| Command | Staff use |
| --- | --- |
| `npm run inbox` | Review saved requests in a private staff terminal. Contains identifying information and any optional notes. |
| `npm run stats` | See month-by-month appointment requests, enquiries and self-reported discovery sources, without guest contact details or health notes. |

The Node service writes encrypted records using AES-256-GCM to `private/` outside the served directory. It generates a separate local key file for development on the first request. Use synthetic data for testing. An owner with the key and records can read the inbox. The local key and records are on the same machine by default. Keep the entire private directory out of source control, web hosting and project ZIPs. Do not upload a populated project directory.

For public use, deploy the Node app behind HTTPS with a persistent private volume, a secret-managed `AYURA_INBOX_KEY` containing 64 random hexadecimal characters, and `AYURA_INBOX` pointing outside the web root. Set the key before collecting records and preserve it securely. Changing it makes existing records unreadable. Retain the original Host header, check the rate limit behind the proxy and protect the staff terminal. Set a clear privacy notice and retention policy appropriate for the clinic before collecting real guest details. Agree on staff responsibility for checking requests, removing expired records and securely backing up the inbox.

Hosting only `dist/` on an HTTP server will display the pages, but the form also requires the same-origin Node endpoint at `/api/requests`. The offline file offers a download instead. Uploading only static pages does not enable booking delivery.

## Optional browser acceptance test

On a development computer with Chrome, install Playwright as a development tool and run the following. It is unnecessary for serving the site.

```sh
npm install --no-save --package-lock=false playwright
npm run test:browser
```

This script starts its own loopback port and disposable inbox. It tests the hero, drawer, Our Roots fade, GSAP lifecycle, apricot highlights, history and lotus at eight viewport sizes, including landscape and the 1660 × 1034 viewport from the reference. It also visits all eight pages at 320, 390, 768, 1024 and 1440 pixels, checks overflow, uses the gallery and navigation, and submits a fictional appointment. Set `CHROME_BIN` to the path of an installed Chromium executable if Chrome is unavailable.

See [QUALITY.md](QUALITY.md) for the prelaunch checks and 90-day improvement plan.
