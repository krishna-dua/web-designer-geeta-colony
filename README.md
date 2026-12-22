# Krishna Dua — Web Designer, Geeta Colony Delhi (client website)

One-page website for local businesses in **Geeta Colony, Delhi 110031 & 110051**:
SEO-ready, mobile-first, with a Three.js hero, 3D CSS mockup, coding/AI typing
effect, pricing, FAQ and an email enquiry form.

- **Designer:** Krishna Dua — Software Engineer, Golden Tree Garments (Delhi)
- **Email:** software.developer.krishna@gmail.com
- **LinkedIn:** https://www.linkedin.com/in/krishna-dua-807771267/
- **Portfolio:** https://krishna-dua.github.io/krishna-dua-portfolio/

## Files

| File | Purpose |
| --- | --- |
| `index.html` | The page (SEO meta + JSON-LD structured data included) |
| `styles.css` | All styling, 3D UI, responsive breakpoints |
| `script.js` | Menu, scroll reveals, hero tilt, typewriter, Three.js scene, email form |
| `assets/` | Images (café, salon, clinic, profile photo) |
| `robots.txt` / `sitemap.xml` | SEO files — replace `YOUR-DOMAIN` after deploying |
| `manifest.webmanifest` | PWA/install metadata |

All asset paths are **relative** (`assets/…`, `styles.css`, `script.js`), so the
site works from any folder or sub-path (GitHub Pages, Netlify, any host).

## Run locally

```bash
python -m http.server 8137   # from this folder
# open http://127.0.0.1:8137
```

Or just open `index.html` in a browser (CDN fonts/Three.js need internet).

## Deploy to GitHub Pages

1. Push this folder to a GitHub repo (root of repo = this folder).
2. Repo **Settings → Pages → Build and deployment → Deploy from a branch**,
   branch `main`, folder **`/ (root)`**.
3. Site goes live at `https://YOUR-USERNAME.github.io/REPO-NAME/`.

## After deploying (SEO checklist)

1. Replace `YOUR-DOMAIN` in `sitemap.xml` with your live URL, and uncomment
   the `Sitemap:` line in `robots.txt`.
2. Update `og:url` in `index.html` to your live URL.
3. In Google Search Console: add the property, submit `sitemap.xml`.
4. Link this site from your LinkedIn + portfolio, and add a Google Business
   Profile for “web designer Geeta Colony”.

## Push commands (after creating an empty GitHub repo)

```bash
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
git branch -M main
git push -u origin main
```

> This folder is already a git repo with an initial commit — just add your
> remote and push.
