# Al Jazibiah Beauty Saloon

Al Jazibiah Beauty Saloon is an independent, women-owned ladies’ salon in Hay Al Nahda, Sharjah. Visitors can explore five treatments, find the salon and ask about an appointment by phone or WhatsApp.

## Pages

| Page | File |
| --- | --- |
| Home | [index.html](index.html) |
| Treatments | [treatments.html](treatments.html) |
| Nails | [treatments/nails.html](treatments/nails.html) |
| Facials | [treatments/facials.html](treatments/facials.html) |
| Threading & waxing | [treatments/threading-and-waxing.html](treatments/threading-and-waxing.html) |
| Hair | [treatments/hair.html](treatments/hair.html) |
| Moroccan bath | [treatments/moroccan-bath.html](treatments/moroccan-bath.html) |
| Your visit | [your-visit.html](your-visit.html) |
| Care guide | [care-guide.html](care-guide.html) |
| Style inspiration | [style-inspiration.html](style-inspiration.html) |
| About | [about.html](about.html) |
| FAQ & booking | [faq.html](faq.html) |
| Contact | [contact.html](contact.html) |

## Before sharing

- **Asad should confirm WhatsApp with the owner.** The salon’s own Maps listing links to [050 243 0796](https://wa.me/971502430796). Check that the number receives calls and WhatsApp messages. Open each treatment link on a phone and check the prefilled text.
- Verify the landline **06 531 7173**, the [Instagram profile](https://www.instagram.com/jazibiah.beauty/) and the [map pin for Malaka St, Hay Al Nahda, Sharjah](https://www.google.com/maps/search/?api=1&query=Al%20Jazibiah%20Beauty%20Saloon%20Hay%20Al%20Nahda%20Sharjah&query_place_id=ChIJcVZpHXdcXz4RUUtDCuiiZ4I).
- Ask the owner to check the treatment descriptions, illustrative photographs and the rating in the closing section. The salon confirms opening times on WhatsApp.
- Check the [sharing preview](images/whatsapp-preview.jpg) and test the deployed pages on a phone.

## Deploy on Vercel

Import the GitHub repository. Select the repository root and choose **Other** as the framework. Leave the install and build commands empty and use `.` for the output directory. [vercel.json](vercel.json) defines the static site and its cache and security headers. [.vercelignore](.vercelignore) excludes documentation, QA, maintenance scripts and reports.

The configured origin is `https://al-jazibiah-beauty-saloon-sharjah.vercel.app`. Home uses `/`. Other URLs keep their `.html` extensions, including the five pages under `treatments/`. [404.html](404.html) uses root-relative links and assets so it works at any depth. It carries `noindex` and stays out of the [sitemap](sitemap.xml).

### Change the site origin

Replace the URL in this command with the new HTTP or HTTPS origin. Omit any path, credentials, query or fragment. Run it from the repository root.

```sh
node scripts/set-site-url.mjs https://al-jazibiah-beauty-saloon-sharjah.vercel.app/
```

The script reads the current origin from the Home canonical link and updates all HTML files, including the treatment pages and 404, along with `robots.txt`, `sitemap.xml` and this README. Running it again with the same origin leaves the files untouched. Redeploy after a change.

## Mobile loading

- High-priority WebP preloads match the hero images. Home switches from portrait to landscape at 768px.
- Each image specifies dimensions, alternative text and responsive sizes. Photos below the hero load lazily and decode asynchronously.
- [site.css](site.css) contains the design tokens and all page styles. The three local WOFF2 subsets preload with `font-display: swap`. The Arabic subset preserves joined lettering in the contact details and footer. [site.js](site.js) runs after the HTML has been parsed.
- HTML, CSS and JavaScript revalidate on each visit. Images, fonts and the favicon are cached for a year. Give replacements new filenames and update their references.

## Local verification

Run the checks from the repository root with Node.js, Chrome, Hallmark and Python 3 with Pillow and NumPy. The local `qa/node_modules` symlink supplies the browser and audit packages. In a fresh clone, link an existing installation or run `npm install --prefix qa --no-save playwright-core puppeteer-core lighthouse chrome-launcher`. Check the Chrome executable in [qa/server.mjs](qa/server.mjs).

```sh
node qa/sloplint.mjs
node qa/check.mjs
node qa/hero-contrast.mjs
node qa/hero-brightness.mjs
python3 qa/contrast.py
node qa/shots.mjs
node qa/lh.mjs
```

Each browser check starts and stops a local server. Layout and interaction tests cover the 13 pages and the 404 at 360, 390 and 430px. Photo checks sample seven widths from 360 to 1920px. The opening screenshots at 390 × 844 go to `qa/reports/shots/`.

Lighthouse runs one page at a time. Local results go to `lighthouse/` and `lighthouse-summary.md`. After deployment, use `node qa/lh.mjs --live` to audit the configured origin and save a separate set of reports in `lighthouse/live/`.
