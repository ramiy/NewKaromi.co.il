# New Karomi Dental Labs

The preview is standalone Hebrew HTML with shared CSS, JavaScript, SVG icons and locally hosted fonts. There is no build step. Run `python3 -m http.server 8124 --bind 127.0.0.1` from this folder and visit [the homepage](http://127.0.0.1:8124/) or [the confirmation page](http://127.0.0.1:8124/thanks/). Paths assume the domain root.

## Pages and sources

The [public sitemap](https://newkaromi.co.il/page-sitemap.xml) listed two pages. Both remain directly addressable.

| Original destination | Handling |
| --- | --- |
| [Homepage](https://newkaromi.co.il/) | Keep. Dentists and clinic managers can review services, inspect real work and contact either lab. Keep `#home`, `#content`, `#contact` and `#footer`. The footer navigation is the HTML site map. |
| Desktop and phone versions of each block | Consolidate under `#services`, `#gallery`, `#about` and `#contact`. The four old CF7 fragments lead to the shared form. |
| [Confirmation](https://newkaromi.co.il/thanks/) | Keep for successful inquiries with direct phone, WhatsApp and home links. Exclude from indexing and the search sitemap. |
| `/lp/` | The original confirmation page linked to a 404. Its replacement links directly to `/`. No server redirect was installed. |
| Telephone, email and WhatsApp | Direct links are preserved. The floating buttons on all three pages use +972526249798 for WhatsApp and the published national telephone number. The footer sharing menu and Facebook link were removed. |

Edit text and metadata in `index.html` and `thanks/index.html`. Update the header and footer in both files together. Maintain the homepage Organization data with contact details. Shared styling, icons and behavior are in `assets/site.css`, `assets/icons.svg` and `assets/site.js`. Each gallery link points directly to the full image. The hero counter and progress track use the number of images in the homepage `.stage` element. Append new slides with a Hebrew alt description and the `hidden` attribute.

- The logo, tooth icon and owner portrait come from the original site's January 2024 uploads (`newkaroni-logo-87.png`, `tooth-icon-120.png` and `ניר-3-min.jpg`). The portrait is resized and converted to WebP. The twelve gallery images come from the February 2024 uploads `NK-{number}-min.jpg`, using `NK-10-M-min.jpg` for number 10. CSS crops thumbnails. Enlarged images retain the original framing.
- The six hero images (crown, implant, veneer, porcelain bridge, clear splint and titanium abutment) and the services section bridge are AI-generated illustrations. They are kept separate from the lab portfolio. Confirm approval for the copy, illustrations, portrait and brand assets before publishing. Public availability alone does not establish reuse rights.
- Heebo variable webfonts are from Fontsource. The OFL license is in `assets/fonts/OFL.txt`.

## Integration and release

The production site uses WordPress, Avada, Contact Form 7, reCAPTCHA and a tag manager. This folder is a front-end redesign. It does not contain the WordPress installation or make changes to it.

1. Test on a protected staging copy. Serve the two HTML routes and `/assets/` at the domain root through the host's route configuration, preserving WordPress, its administration, uploads and `/wp-json/`. Alternatively integrate the markup into WordPress page templates. Use a single source for metadata, form scripts and sitemap output. With Yoast, retain its sitemap URLs and mark the confirmation page noindex. The included robots and XML files are for static routing.
2. Preview hosts use an explicitly labeled email draft. On `https://newkaromi.co.il`, the shared form uses the published form 46 on page 341, including the original field names, required name and phone, and reCAPTCHA action. It posts to `/wp-json/contact-form-7/v1/contact-forms/46/feedback`. Only `mail_sent` opens `/thanks/`. Keep direct links available even if scripts fail.
3. Recheck the public site key, plugin version, IDs, spam settings and routing with the site administrator. Use an approved test recipient and staging key to check delivery and errors before release. Review consent and analytics requirements before reinstating the original tracking. Tracking is omitted from the preview.
4. Deploy HTML and assets together after approval. Purge cached pages and assets. Verify the canonical URLs, fragment links, phone and chat actions, inquiry delivery, confirmation and return route from a fresh browser and a returning session.
