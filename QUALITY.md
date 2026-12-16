# AYURA quality and search review

This plan applies the supplied SEO + AEO + GEO Complete Master Notes, especially the content, crawler, measurement and 30/60/90-day sections. Keep a dated record of checks and decisions.

## CR-005 full-screen Roots

Open `/#roots` and use the Our Roots shortcut from the hero. At standard zoom, compare the header bottom to the top of Roots and its bottom to the browser viewport. Allow a pixel for rounding. Check 1837 × 1032, 390 × 844, 320 × 568 and a landscape phone. The entire story button should be visible. Large type must remain reachable by scrolling. Verify a normal scroll past the panel reaches Mission. Check the HD JPEG before playback, the optional GIF on Play and the HD image again on Stop. With no GIF installed, check that the button is absent. Confirm that motion never starts on its own.

## CR-004 visual acceptance

Record device, viewport, browser, date, observed result, severity and owner. Reproduce and retest failures against the same inputs before closing them.

1. Check the full-height hero, bilingual logo and menu. Confirm the soft apricot accent (#F2B277). Scroll to Our Roots and check for direct movement with no hold. Select the Roots shortcut and check its short dissolve, the illustrated backdrop and the irregular white text panel. Confirm the supplied still with motion disabled.
2. Move through Mission and Vision in both directions. Both use full-bleed photos. Mission puts the paragraph on the right. Check that the header and previous block do not obscure the active text. Compare 768 and 769 px and toggle reduced motion.
3. Compare 760 and 761 px. On aroma green (#97C49E), verify all five names appear with no selected row. Scroll in both directions, then use hover, tap and keyboard. Check the apricot highlight, photo, duration and ingredients each time. Compare booking and enquiry preselection. Verify the CSS arrow, its 52 px reveal and the touch alternative.
4. Test Home, Our Story and treatment links in quick succession. Use Back and Forward. Confirm a single header, main and footer, correct metadata, focus at the destination and working menu. Test Contact as a full load.
5. Inspect the enlarged gold-edged lotus turn (up to 350 px wide) on ivory, its still alternative and the gold gradient over the forest across all routes. Compare the supplied search title and description. Verify certification and promotional wording with the owner before release.

## Before publishing

- Confirm the business owns the domain, recognises its photographs as illustrations and approves the five services, ingredients, durations and hours. Obtain a qualified review of treatment and heat-safety language. The written descriptions are wellness information and carry no guaranteed results.
- Check the clinic name, full address, phone, email and profiles against actual listings. Validate qualifications and licensing evidence before adding claims to the story. The site omits blank fields.
- Rebuild, run `npm test` and run `npm run test:browser` in a browser-enabled development environment. Check the homepage at 320, 390, 768, 1024 and 1440 px, both orientations, 200% zoom and reduced motion. Look for text wrapping, focus indicators, contrast over each picture, mobile menu visibility and accurately framed subjects.
- Use only the keyboard to reach all treatments, book, change treatments, edit a draft and dismiss the gallery with Escape. Repeat the flow on a touchscreen. Try a real iOS and Android browser with a different device time zone.
- Send fictional appointment and question requests to the local service. Confirm that retries of the same payload create a single reference, browsing cannot reach the private inbox, and staff can retrieve requests. Remove test records before launch.
- Compare the eight canonical URLs with sitemap.xml, the visible page titles and the business fields in structured data. Check the absolute host in robots.txt and social cards. Verify the production proxy gives 200 for content and 404 for an unknown path. Confirm the crawler rules match the clinic’s preference. OAI-SearchBot and general search are allowed on content pages. GPTBot is disallowed as specified in the brief. Crawlers cannot be relied on for access control.
- After deploying over HTTPS, check the [Schema.org validator](https://validator.schema.org/), [Rich Results Test](https://search.google.com/test/rich-results), [PageSpeed Insights](https://pagespeed.web.dev/) and [Search Console](https://search.google.com/search-console). Submit the sitemap on the verified site. Record real test results separately from local checks.

## Review schedule

| Period | Review | Decision to document |
| --- | --- | --- |
| Days 1–30 | Establish baseline page indexing, Colombo search queries, clicks, mobile speed, brand accuracy and enquiries. Check whether each treatment is easy to find. | Rank problems by the number of visitors affected, urgency and effort. Assign an owner and a review date. |
| Days 31–60 | Read recurring guest questions in aggregate. Improve one high-intent page at a time. Repeat the booking and metadata tests. | Compare equivalent time periods. Keep useful changes and record any seasonal factors. |
| Days 61–90 | Repeat the baseline prompts, compare enquiry quality with confirmed bookings and review local listings. Replace illustrations with approved real images when available. | Record which edits improved comprehension or booking completion and which need another test. |
| Monthly afterwards | Run tests, review search visibility and mobile experience, confirm contact details, check for broken links, and review any ingredient or safety changes. | Date the review, assign the next fix and recheck after deployment. |

Track the 75th percentile of real-user loading, interaction and layout stability separately for mobile and desktop. The guide’s performance targets are LCP at most 2.5 seconds, INP at most 200 ms and CLS at most 0.1. A local test cannot establish field performance.

## Measurement

- Run `npm run stats` for the counts by self-reported discovery source. Count booked visits separately from requests. To compare channels, divide confirmed appointments from a source by all appointment requests from that source over the same period. Mark zero denominators as unavailable.
- Check for patterns in the questions visitors ask before booking. Keep personal information, form values, health notes, emails and phone numbers out of analytics, public logs and AI prompts. The project includes no third-party analytics scripts.
- Use the same example prompts across search products and record date, language, location, product and model. Example queries include “Where can I get an Abhyanga massage in Colombo?”, “How long is a Swedana visit at AYURA?” and “What oils are used during Shirodhara at AYURA?” Record whether the brand was mentioned, the cited page and whether the answer accurately represented what appears on the page. Repeated results can vary. A higher mention rate alone does not prove that a page change caused it.

## Editorial references

- The [University of Colombo Faculty of Indigenous Medicine](https://fim.cmb.ac.lk/about-ayurveda-section/) describes the monastic hospital evidence at Mihintale.
- The [University of Colombo manuscript study](https://archive.cmb.ac.lk/items/d926c3b0-29f1-4372-b5c7-840001927d0d) discusses oral transmission and ola-leaf records.
- [NCCIH’s massage overview](https://www.nccih.nih.gov/health/massage-therapy-what-you-need-to-know) gives context for limits on claims about clinical outcomes.
- The session descriptions and opening times come from the supplied AYURA brief. They must be confirmed by the operator. No staff identity, approved premises, certification or cure can be inferred from an image.
