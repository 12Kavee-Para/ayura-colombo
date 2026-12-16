# AYURA v1.4.1 · Maintenance and release record

This project uses the six practices in *SE2030 Lecture on Supportive Processes*, slides 2 and 33. This record covers the 16 December 2026 homepage and navigation changes. No live deployment, clinic approval or external certification is implied.

## Configuration management · slides 5–6

| Controlled item | Source of truth | Check |
| --- | --- | --- |
| Service names, ingredients, timings and gallery | `src/content.mjs` | Compare all five pages and selection in the booking form |
| Name, profiles, contact details and credentials | `src/clinic.json` | Owner verifies information before release. Leave unknown values empty. |
| Markup, metadata and paths | `build.mjs`, `src/sections.mjs` and `src/icons.mjs` | Rebuild. Compare all canonical URLs, headings, images and structured data. |
| Photo sizes, fonts, styles, interaction and scheduling | `dist/assets/` | Retain this folder during builds. Check rendering, file size and reduced motion. |
| Booking delivery and offline review | `server.mjs` and `preview.mjs` | Use synthetic data. Distinguish downloaded drafts from requests received. |
| Animation dependency | `package-lock.json` and `src/gsap-3.15.1-browser.tgz` | Install offline, compare the distributed files with the two official browser builds and retest at the mobile breakpoint. |
| Change evidence | Test files, `package.json`, this record, `QUALITY.md`, `README.md` and `release.json` | Check version, SHA-256 digests and the verification results below. |

The maintainer runs `node update.mjs --verify` on the release, then `npm run build`, `npm test` and the same verification again. Both digest checks should pass. The manifest records expected bytes and previous hashes for changed files. It excludes itself. After intentional edits, compare the Git diff and create a new versioned manifest for the next release. Private keys, guest records and local backups stay out of distributions.

## Change management · slides 7–11

| CR-005 stage | Record |
| --- | --- |
| Request | Make Our Roots fit the screen and clarify its illustration. |
| Impact | Homepage sizing and artwork, playback, offline copy, tests and updater. The header is opaque on the scrolled homepage. Booking, clinic settings, metadata and page text stay unchanged. |
| Implementation | Subtract the responsive header from the dynamic viewport. Use a flexible image above the text on phones. Offer the lower resolution animation on demand so it cannot obscure the 2720 × 1530 original at rest. |
| Review | Check the reference desktop, phone and landscape sizes. Allow extra height for enlarged type. Watch the image load on a slow connection and keep the GIF off the initial request path. |
| Rollback | Restore the printed backup using the separate release directory as described in README.md. Keep existing optional artwork and booking records. |

| CR-004 stage | Record |
| --- | --- |
| Request | Soft apricot replaces orange. Shorten Our Roots, mirror Mission, present five treatments before selection, improve photos and enlarge the rotating lotus. |
| Impact | Shared styles, home sections, gallery, treatment pages, offline copy and upgrade path. Booking routes, data structure, scheduling and clinic fields remain unchanged. |
| Implementation | Roots uses the supplied illustration. The file named GIF held one PNG frame, so the build uses a subtle CSS drift and supports the actual GIF at launch. The list switches to a two-column layout at 761 px. The emblem reaches 350 px on wide screens. |
| Risks | A stale server may show old files. The launcher checks release hashes and prints a fresh local port. The installer backs up changed files and stops on unknown edits. Check a real device for scrolling and readability. |
| Verification | Run the build and tests below. Compare all five selected panels and the two unselected layouts. The reviewer should confirm the footage and approve copy before public deployment. |
| Rollback | Stop the server, restore the printed backup with the separate release, then restart. The restored file set matches the pre-upgrade installation. |

| CR-003 stage | Record |
| --- | --- |
| Request | Apply the three brand colors, new search text, Roots placement, native transitions, GSAP sections, interactive treatments and approved footer design to the existing site. |
| Impact | Eight routes share the visuals. The 404 also uses the new footer. The server adds SVG media handling. Keep booking code and clinic data unchanged. Budget an additional device and accessibility review. |
| Review | The owner requested implementation of the treatment and footer prototypes. The clinic still needs to verify the search description, credentials and operational details before publication. |
| Implementation | The developer selected Mission reveal and Vision parallax. Small screens simplify the reveal and pin Vision. A shared navigation script disposes old page behaviour. Each treatment retains a permanent URL. |
| Verification | Run `npm test` for six site and request checks, five homepage checks and five transition checks. The latter use recorded calls for section timing. The rendered DOM was exercised at simulated 390 and 1440 px dimensions. Real browser review is pending because this host denied a local listening socket. |
| Closure | Retain the v1.2.0 backup. Record the browser results, decision and owner below after review. Follow the README to roll back if a regression prevents booking or navigation. |

### Previous revisions

| CR-002 stage | Record |
| --- | --- |
| Request | Open a drawer from the right on desktop and mobile, restore both languages in the logo, remove the Mission cue, enlarge the portrait and replace cards with treatment rows. |
| Impact | Shared markup affects all eight public pages and the 404. No new runtime libraries, images, third-party scripts or paid services. Carry out a keyboard and touch review before publishing. |
| Review | The revision was requested by the owner. WhatsApp stays hidden pending a confirmed number. Keep the earlier full-screen hero and page URLs. |
| Implementation | The native dialog controls focus. The Mission photo fades at a fixed position. The target diameter at the reference width is 466 CSS pixels inside a 486 pixel ring. Each treatment has a dedicated row, link and clipped image. |
| Verification | Six existing site tests and five updated tests cover routing, bookings, artwork, drawer events, scroll calculations and motion preferences. The browser suite needs a host with local server access. |
| Closure | Ready for owner review. Record a dated decision after inspecting the typography, bilingual mark and transitions on both desktop and mobile. |

The earlier release is retained for rollback.

| CR-001 stage | Record |
| --- | --- |
| Request | The previous hero exposed the next section at the bottom of the screenshot. Fill the viewport, animate the Mission picture from the lower left, then show Vision and upward-moving glass cards. |
| Impact | Changes affect the homepage, shared styles and interaction script. The seven other public pages use those assets and need regression checks. Allow one browser and touch-device review before publishing. No extra runtime packages or paid services. |
| Review | The owner requested this revision. Business details and approval to publish are separate decisions. |
| Implementation | Codex adapted the scroll behaviour of the downloaded Alexa Devaney example. The portrait follows the visitor’s scroll, reverses on the way up and rests within a gold brush circle. The gallery stays manual. The five linked treatment panels rise in sequence. |
| Verification | Six existing site tests and three new homepage tests cover the routes, form, scroll maths, card timing and motion preference. Test data stays local. Browser rendering remains open because this environment denied the loopback port. |
| Closure | Implemented for review. Record the browser, device, outcome, reviewer and date after acceptance. Record release or rollback and notify the clinic operator. |

## Version control · slides 12–16

The Git history starts at `v1.0.0`. `v1.1.0` identifies CR-001. `v1.2.0` identifies CR-002, `v1.3.0` identifies CR-003 and `v1.4.0` identifies CR-004. `v1.4.1` identifies CR-005. A portable copy of the history is supplied beside the project directory in the release ZIP. To review it from the extracted parent directory, use the following commands.

```sh
git clone AYURA-history.bundle ayura-review
cd ayura-review
git diff --stat v1.4.0 v1.4.1
git switch -c review/next-change
```

Use one issue and branch per change. Record the reason, scope, likely effort and risks. Review the diff, run the checks and merge accepted work. Tag the release and retain the previous package. For the installed copy, follow the backup and restore steps in README. Keep the database key and inbox separate from any code rollback.

## Risk management · slides 17–22

| Risk | Likelihood / impact | Owner and response |
| --- | --- | --- |
| Search copy overstates evidence | Medium / high | Clinic owner checks qualifications and the suggested outcome language before publishing. |
| Incorrect route or stale handlers after fast visits | Medium / high | Developer tests hover, rapid clicks and history traversal. Compare title, canonical, current menu item and a single live main element. |
| A card moves while a visitor is choosing | Medium / medium | Test touch, pointer and keyboard on either side of 819 px. Check all five links individually. |
| Browser controls or larger text clip the hero | Medium / high | Developer checks short landscape views, the reference viewport and 200% zoom. The hero may grow to keep content reachable. |
| Motion discomfort or slow devices | Medium / medium | Developer tests reduced motion and scrolling in both directions. The portrait and rows stay visible without animation when reduced motion is enabled. |
| Site changes overwrite local work | Low / high | Maintainer compares hashes before updating. Stop on conflict and reconcile the files in a separate branch. Restore the backup if the release fails. |
| Health notes appear in reports or downloads | Low / high | Operator uses fictional data in testing, protects the private inbox and reviews retention. Share only aggregate source counts. |
| A visitor assumes an offline draft is confirmed | Medium / high | Operator checks the server receipt, then confirms the visit directly. The review copy saves a draft locally. |
| New scope or a single maintainer delays release | Medium / medium | Project lead gives new features a separate change number. A second maintainer rehearses the checks and rollback. |

## Continuous improvement · slides 23–25

The first issue was visible at 1660 × 1034. The previous 80% rule allowed about 827 pixels for the photograph. The new minimum tracks the full dynamic viewport. Monitor this example on every release.

1. **Measure** the screen fit, number of working treatment links, duplicate submissions and mobile performance. Targets are full coverage at standard zoom, five working links and zero duplicate receipts for a retry.
2. **Review** results with the clinic. Use aggregate `npm run stats` figures and anonymous usability feedback. Separate appointment requests from confirmed visits.
3. **Improve** one issue at a time. Recheck the same viewport or booking case. Keep the change only if it meets its goal without introducing regressions.
4. **Record** the date, owner, evidence and next review. Use the 30, 60 and 90 day schedule in `QUALITY.md`. Field speed and conversion rates require a live baseline.

## Knowledge transfer · slides 26–32

The maintainer demonstrates a clean build and the following checks in a disposable copy. A second maintainer then repeats the work while the first observes. Record who completed it and any unclear steps.

- Scroll from the oil photograph to the illustrated white Roots panel and back. Check Mission on the right and Vision on the left. Arrive at the full unselected list, then scroll down and back, watching each picture and activity link change.
- With reduced motion enabled, verify the photo and rows remain visible without movement. Open the menu, tab through its links and use Escape, the close button and the outside area in turn. Check that page scrolling resumes, focus returns to Menu, and the first screen has the correct logo on desktop and mobile.
- Select Shirodhara, review a fictional request, edit the time and submit on the local Node server. Check that the reference appears once in the test inbox. In the offline preview, verify that only a local draft is offered.
- Rebuild after changing a test copy of one product description. Explain which page changed, restore the previous copy and repeat the tests. Practise the rollback instructions on a second folder.

| Date | Owner | Evidence or decision | Next action |
| --- | --- | --- | --- |
| 15 Dec 2026 | Codex | CR-001 implemented and locally tested. Browser check blocked by the host environment. | Review in a browser before release. |
| 15 Dec 2026 | Codex | CR-002 replaces the original motion and cards. Drawer behaviour and scrolling logic passed local tests. | Review browser rendering and confirm the clinic phone number. |
| 15 Dec 2026 | Codex | CR-003 integrated in the matching checkout. Automated checks and a simulated navigation review are recorded above. | Verify the native fade and physical device behavior using `QUALITY.md`. |
| Pending | Clinic and maintainer | Record device results, verified business details and acceptance here. | Decide whether to release, revise or restore. |
| 16 Dec 2026 | Codex | CR-004 passed 16 automated tests. Chromium 141 exercised eight viewport sizes, from 320 × 568 to 1920 × 1080. All eight routes and a temporary booking passed at 320, 390, 768, 1024 and 1440 px. Checked clean, repeated, partial and conflicting upgrades and restoration in isolated copies. | Clinic owner reviews desktop and phone layouts, confirms the original animation and checks contact details. No live deployment. |
| 16 Dec 2026 | Codex | CR-005 passed 17 Node tests. Firefox 162 measured the Roots bounds at 16 viewport sizes, including 1837 × 1032 and 390 × 844. The shortcut, playback switch and story link worked at both sizes. | Check browser toolbar changes on a physical phone. |
