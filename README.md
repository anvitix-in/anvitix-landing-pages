# Anvitix website

Static company site (HTML, CSS, JavaScript) for GitHub Pages. No build step is needed to deploy.

## Pages

- `index.html` – Home: hero, connected vendors, services, process, Why Anvitix (trust), About Us, Contact
- `services/software-development.html`, `software-testing.html`, `devops.html`, `secops.html`, `cloudops.html` – service detail pages
- `careers.html` – careers and open applications
- `privacy.html`, `terms.html` – legal pages (**drafts: have a lawyer review them**)
- `404.html` – not-found page (uses root paths, so it works at any URL depth on the custom domain)

## Other files

- `style.css` – all styles, including the dark theme (`html[data-theme="dark"]`)
- `script.js` – theme toggle, mobile menu, scroll transitions, contact form (opens email)
- `assets/logo/` – site logo. **Every page uses `assets/logo/anvitix-logo-horizontal-on-dark.svg`**; replace that file to change the logo everywhere.
- `assets/fonts/inter-latin.woff2` – self-hosted Inter font (SIL Open Font License)
- `assets/vendors/*.png` – connected vendor logos (transparent PNG)
- `assets/og-image.png`, icons, `favicon.ico`, `site.webmanifest` – link previews and browser/app icons
- `sitemap.xml`, `robots.txt` – for search engines
- `CNAME` – custom domain `anvitix.in`; `.nojekyll` – serve files as they are

## Things to fill in before launch

Placeholders are marked with a dashed amber border and a "Placeholder" tag:

- Home → Certifications & memberships (4 boxes)
- Privacy Policy → Grievance Officer name
- The "Draft for review" note at the top of both legal pages (remove after legal review)

To hide every placeholder until you fill it in, uncomment the `[data-placeholder]` line in `style.css`.

## Editing

Edit the HTML files directly. Optionally, `../anvitix-site-src/build.py` regenerates all pages (shared header,
footer, logo path, services content) in one go: `python3 build.py`. If you use it, make content changes there,
because it overwrites the HTML pages.

## Cache busting

Pages load `style.css?v=3` and `script.js?v=3`. When you change the CSS or JS, bump the number
(`VERSION` in `build.py`, then rebuild, or find-and-replace `?v=3` in the HTML) so browsers fetch the new files.

## Deploy on GitHub Pages

1. Push the contents of this folder to the root of the `main` branch of a GitHub repository.
2. Settings → Pages → Build and deployment → **Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Custom domain: keep `CNAME`, then add DNS records at your registrar:
   - `A` records for `anvitix.in` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` → `<your-github-username>.github.io`
   Tick **Enforce HTTPS** once the certificate is issued.
4. After launch, submit `https://anvitix.in/sitemap.xml` in Google Search Console and Bing Webmaster Tools.

## Run locally

`python3 -m http.server` in this folder, then open http://localhost:8000.
