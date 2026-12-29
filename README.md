# OneFitfinity public website

[View the Clementi gym website draft](https://limyousheng.github.io/OneFitfinityWeb/)

The draft introduces gym membership and personal training. It uses React, Vite, CSS, self-hosted fonts and static HTML generated at build time. GitHub Pages serves each route directly, including the eight public trainer profiles.

## Preview scope

- Member sign-in and View plans can open the [official Glofox demo](https://www.glofox-demo.com/memberships/). Its sample prices belong to the demo gym. Use it for viewing only. It is not a verified payment sandbox. Never submit login, registration or payment information there.
- The demo loads only when selected. A warning and Close button remain visible above the third-party portal. Closing the dialog removes the iframe. Glofox controls the embedded content and may use cookies. The site does not read the form fields. The iframe restricts form submission, popups, top-level navigation and the browser Payment Request API. These restrictions cannot prevent every request made by the portal itself.
- Trainer enquiries stay on screen for review. Use sample information. There is no submission or storage service.
- The trainer directory and individual profiles are generated from `public/content/trainers.json`. All eight profile links work without JavaScript. Listings and profiles recheck the public snapshot at entry and on return. Home still fetches its featured trainers separately.
- Profile changes require a new build. The website is independent of the staff application. It has no live visibility controls or staff connection.
- This preview is public. The noindex directive discourages search indexing and provides no access control. Keep private material, source archives and private contact details out of this repository. The public Clementi gym number (+65 9772 3345) is shared by Visit us in the footer, Home, About and the gym’s search listing. Use the public contact in `src/site.js` for these links.

## Development

Use Node.js 24 as specified in `.nvmrc`. Run `npm ci` followed by `npm run dev` to work on the site locally. To reproduce the project path and test generated files, run the following commands.

```sh
export BASE_PATH=/OneFitfinityWeb/
export SITE_ORIGIN=https://limyousheng.github.io
npm run build
npm test
npm run preview
```

GitHub Actions tests a production build on a reserved example domain, then rebuilds the non-indexable preview and runs the desktop and phone browser checks. A successful main build publishes only the tested preview through GitHub Pages. Follow the [search launch checklist](SEO.md) before switching to the final domain.

### Preparing photos

The website serves responsive WebP files from `public/images`. Home reuses the gym hero for the membership link. Phones download a wide crop of the entrance. Gym Membership uses four small equipment photos with the same framing as the original training floor. The largest four together must stay below 225 kB.

To replace the photos, use ImageMagick 7 and keep the originals outside the repository. The normal build and GitHub Pages deployment use the prepared files directly.

1. Put the three original photos in a private folder under `gym/gym-interior.jpg`, `gym/storefront-angle.jpg` and `gym/storefront-front.jpg`.
2. Add `portraits/<trainer-id>.jpg` for each published trainer. An RGB PNG takes precedence. For Sebastian’s CMYK image, use `pdfimages -png` on the original poster and name the extracted photo `portraits/sebastian.png` to preserve the printed colours.
3. Run `node scripts/prepare-photos.mjs /path/to/private-folder` from the repository root. This also exports stripped JPEGs for link previews in `public/share`. Check the crop coordinates in the script if the gym or entrance photo changes. Edit image widths in `src/photoWidths.js`.
4. Run `npm run build` and `npm test`. Check the portraits, equipment close-ups and entrance at phone and desktop widths before publishing.

## Opening hours

Keep `src/opening-hours.json` identical to `backend/app/opening-hours.json` in the staff project. Until the Owner confirms the Singapore schedule, `weekly` stays `null` and pages omit hours from both visible text and search data.

When confirmed, copy the complete week from the staff project. Each full English weekday takes one opening and closing pair in 24-hour format, or `null` for closed. Run `npm run build` and `npm test`. Check Home, About and Visit us in the footer. Both repositories need a release to change the live hours.

## Before public launch

- Replace the approved draft snapshot and static profile copies with a public data source enforcing visibility for listings, direct profile pages, portraits and enquiries. Handle withdrawals and cache expiry before relying on live visibility.
- Replace the sample branch in `src/ui.jsx` with OneFitfinity’s [Web Portal integration](https://support.glofox.com/hc/en-us/articles/46467054932244-How-to-Integrate-the-Glofox-Web-Portal-to-Your-Website). Review the production permissions separately with Glofox and verify member sign-in and checkout before removing the demo warnings. Update the privacy notice and tests, connect the enquiry service and verify contact links.
- Use the [production build settings](SEO.md) for the final domain. Keep temporary deployments out of search results.
- Retain font licences in the published credits directory.

## Public content and interaction

- The mission line comes from the storefront, logo and [Clementi Instagram profile](https://www.instagram.com/onefitfinity_clementi/). The first-person introductions follow the eight supplied R4 trainer posters. The brand spelling and a typo in the text about sarcopenia have been corrected.
- The transparent sticky header uses the dumbbell symbol in a circular home link. The footer keeps the full logo. The Member sign-in button has a 40 px face on phones and a 44 px face elsewhere, with at least 44 px of tap height. The other page actions keep square corners.
- The header logo uses the transparent symbol from the favicon. Its circle is 56 px on desktop and matches the menu button on tablets and phones. The logo, navigation, menu and Glofox panel share a dark charcoal background that turns indigo on hover. The current page stays indigo. The two Member sign-in colours overlap only at the diagonal. All header controls share a soft shadow and stay borderless at rest, on hover and on the current page. Keyboard focus retains its visible ring.
- The Member sign-in link uses the [official ABC Glofox logo for dark backgrounds](https://www.glofox.com/wp-content/uploads/2023/07/Glofox-logo.svg) served locally. Open Glofox demo then Login / Register shows the example sign-in screen.
- The training goal filters group the published bios and qualifications for browsing. They do not determine availability. Review these groupings whenever the roster changes.
- Home and Gym Membership use the same photo of the training floor. Update the photo and equipment list together if the layout changes.
- About opens with Chau’s portrait behind the floating navigation. On phones, keep her full portrait from head to hands visible below the controls. Crop only the ceiling above her. The story includes the four dated milestones in the owner review. The current portrait, qualifications and coaching introduction come from the trainer poster. Keep the source wireframe private.
- The homepage gym photo fills the full width behind the floating navigation. The full OneFitfinity logo and its mission line appear together in the centre. The heading's image description makes the complete line available to screen readers. A light strip separates the photo from the training choices.
- The full logo, mission and location stay visible on Home. Hovering with a mouse gently zooms and brightens the photo behind them. Touchscreens and reduced motion skip this effect. Neither hero photo opens a link or dialog.
- Chau’s journey centres each date and description below its marker. The five milestones form a row on tablets and desktops and a vertical list on phones. Mouse hover adds a ring and lifts the year slightly. Reduced motion keeps the year still.
- Every page opens behind the floating navigation. Trainer profiles, enquiries, Member sign-in, Privacy and the missing-page screen use the same dark opening as the directory. The controls leave room for the back link or heading. Angled name strips and zooming photos stay inside their cards.
- Home links the gym and coaching photos to Membership and Personal Training. The gym photo settles first, the paths brighten together and their arrows move once.
- Every page ends with two charcoal panels above the footer. The arrow turns pink on hover, keyboard focus or press. Each whole panel is a link, including its background. They stack on phones. On Gym Membership and Personal Training, the matching panel jumps back to the plans or trainer filters on that page.
- The footer centres Explore, Members and Visit Us in three equal columns. Privacy sits under Explore. Below the divider, one row holds the copyright on the left, the full gym address in the centre and the logo on the right. Leave room for the back-to-top button beside the logo on wider screens and below it on phones.
- Back to top is a borderless pink circle that turns indigo with a white chevron on hover. Keep the keyboard focus ring visible and allow room for the footer’s full entrance animation.
- The 750 ms logo ripple uses the same-site referrer for page changes. Navigation starts immediately. Direct entry, reload, history navigation, missing referrers and reduced motion skip the ripple. The page stays usable without scripts.
- Once the page has loaded, a 100 ms mouse hover or keyboard focus can prefetch the HTML of Home, About, Gym Membership, Personal Training or a trainer profile. The browser can skip the hint. Each page offers at most three distinct destinations. Touch scrolling, same-page jumps, query links and external sites never trigger it. Offline status, Data Saver and slow connections suppress hints when the browser reports them.
- The floating chevron appears after 200 pixels of scrolling and returns focus to the main content.
- The 16 px mouse cursor stays borderless. It is black on light surfaces, white on dark sections and hero photos, and pink on links and controls. It returns to black on surfaces that stay pink during hover. Only the colour transitions, over 120 ms. Touch, text entry, forced colours and dialogs keep native controls. Reduced motion disables the colour transition, intro, ripple, scroll animation and section reveals.
