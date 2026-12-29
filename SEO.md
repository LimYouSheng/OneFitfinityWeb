# OneFitfinity search launch checklist

## What gets indexed

GitHub Pages is the public preview. Every preview page carries `noindex,nofollow`, and the preview build omits the sitemap. Crawlers need access to the HTML to read this instruction. A project site under a GitHub Pages subdirectory cannot control the host's root `robots.txt`. Keep the page-level instruction in place.

| Pages | Final domain | Search information |
| --- | --- | --- |
| Home | Include | Gym, address, website name and official Instagram profile |
| About | Include | Gym history and entrance photo |
| Gym Membership | Include | Membership service and provider |
| Personal Training | Include | Directory linking to every published trainer |
| Individual trainer profiles | Include | Trainer name, photo, introduction and gym affiliation |
| Member sign-in, enquiry and privacy | Exclude | Pages remain available by direct link |
| Missing page | Exclude | Serve HTTP 404 without a canonical link |

With eight published trainers the production sitemap contains 12 URLs. Each listed page has one absolute canonical URL, one main heading and a distinct search description. Profile URLs end in a slash. Filters and enquiries do not create additional search pages. Search engines choose when to crawl and which titles, descriptions or rich results to show.

## Before enabling indexing

- [ ] Confirm one preferred HTTPS hostname with the gym. Keep the public website and staff portal on separate hosts.
- [ ] Verify the gym name, address, Instagram account and map destination against the owner's current public listing. Use the same details in the footer, page copy, structured data and Google Business Profile. Obtain approval before publishing phone numbers, opening hours, offers or fees.
- [ ] Replace the sample Glofox destination and preview enquiry flow. Check the privacy text and remove demo-only instructions when the live integrations work.
- [ ] Confirm the list of public trainers, photos, qualifications and introductions. Reconcile the public source, HTML, social cards and caches with current visibility before switching on live changes.
- [ ] Check the [photo preparation instructions](README.md#preparing-photos) when changing the roster. Remove withdrawn images from both `public/images` and `public/share`. Update the short descriptions in `scripts/seo.mjs` when bios change.
- [ ] Keep the preview on its default settings. Set `SITE_MODE=production` only in the release build for the final website.

## Rehearse the production build

Run from the repository root with Node.js 24. This example uses a reserved hostname for local verification. Replace it with the confirmed public origin when preparing a release. Keep the hostname free of paths, query strings and fragments.

```sh
npm ci
export SITE_MODE=production
export SITE_ORIGIN=https://onefitfinity.example
export BASE_PATH=/
npm run build
npm test
cat dist/robots.txt
cat dist/sitemap.xml
```

Only deploy a build made with the confirmed hostname. The build embeds the hostname in canonical links, structured data, share images and the sitemap. Rebuild when it changes. The GitHub Pages workflow performs the rehearsal, then rebuilds with preview settings before packaging.

To return a local workspace to the Pages preview, run the following commands.

```sh
export SITE_MODE=preview
export SITE_ORIGIN=https://limyousheng.github.io
export BASE_PATH=/OneFitfinityWeb/
npm run build
npm test
```

## Hosting checks

- [ ] Redirect HTTP and alternate hostnames to the preferred HTTPS hostname with permanent redirects. Preserve paths and query strings. Redirect explicit `index.html` URLs and slashless page paths to their canonical directory URLs.
- [ ] Serve each directory's own `index.html` on direct entry. Check Home, About, Membership, the trainer directory and a profile with JavaScript disabled.
- [ ] Return the custom `404.html` with HTTP 404 for an unknown URL. Check that removed profile URLs also return 404 or 410 unless there is a genuine replacement.
- [ ] Check that `/robots.txt` and `/sitemap.xml` return 200, that every listed URL returns 200 without redirects and that no hosting header adds `X-Robots-Tag: noindex` to public pages.
- [ ] Check that the gym and trainer images load without login. Ensure any cache policy for HTML, photos, share cards and the roster supports prompt withdrawals. Keep long immutable caching for fingerprinted assets only.
- [ ] When changing the roster, rebuild the directory, profile pages and sitemap. Remove old deployment objects and invalidate cached copies, including social previews where the platform permits it.

## After the final domain is live

- [ ] Verify the domain in [Google Search Console](https://search.google.com/search-console) with the DNS record provided for that property. Submit `/sitemap.xml`, then use URL Inspection on Home, Membership, the directory and a profile.
- [ ] Check the home and profile pages in the [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/). Check the displayed address, trainer name and breadcrumbs.
- [ ] Confirm the website link on the gym's [Google Business Profile](https://business.google.com/). Submit the same sitemap in [Bing Webmaster Tools](https://www.bing.com/webmasters/) if the owner uses it.
- [ ] Share a homepage link and a trainer link privately for approval. Check the title, image crop and destination in the messaging apps members use.
- [ ] Review [PageSpeed Insights](https://pagespeed.web.dev/) for phone and desktop. Recheck indexing, crawl errors, search queries and Core Web Vitals in Search Console as data becomes available.
