# Web Designer in Geeta Colony, Delhi — Krishna Dua

Fast, SEO-ready, mobile-first websites for local businesses in **Geeta Colony, Delhi (110031 & 110051)** — cafés, salons, clinics, gyms, boutiques, schools and shops.

**🌐 Live website:** https://krishna-dua.github.io/web-designer-geeta-colony/

**Get in touch:** [software.developer.krishna@gmail.com](mailto:software.developer.krishna@gmail.com) · [Message on LinkedIn](https://www.linkedin.com/in/krishna-dua-807771267/) · [Portfolio](https://krishna-dua.github.io/krishna-dua-portfolio/)

---

## What this site does

A one-page website built to turn Google searches into customers:

- **Three.js 3D hero** — particle field + wireframe shapes with mouse parallax (lightweight: pauses off-screen, reduced on mobile, off for reduced-motion users)
- **3D CSS browser mockup** with a live **coding/AI typing effect**
- **SEO built in** — keyword title & meta, Open Graph/Twitter cards, JSON-LD structured data, geo tags, `robots.txt`, `sitemap.xml`
- **Three concept designs** (Café · Salon · Clinic) business owners can pick from
- **Clear pricing** — one-page ₹4,999 · business website ₹9,999 · custom software on request (domain/server charges discussed upfront)
- **Email enquiry form** — opens the visitor’s email app pre-filled; no WhatsApp, no backend needed
- Fully **responsive** at every screen size, dark theme throughout

## Tech

Plain **HTML · CSS · JavaScript + Three.js** (no build step, no framework lock-in).
All asset paths are relative (`assets/…`, `styles.css`, `script.js`), so it works
from any folder or sub-path — GitHub Pages, Netlify, any host.

| File | Purpose |
| --- | --- |
| `index.html` | Page content, SEO meta, JSON-LD schema |
| `styles.css` | Design system, 3D UI, responsive breakpoints |
| `script.js` | Menu, scroll reveals, hero tilt, typewriter, Three.js scene, email form |
| `assets/` | Images (café, salon, clinic, profile photo) |
| `robots.txt` / `sitemap.xml` | Search-engine files |

## Run it locally

```bash
cd website
python -m http.server 8000
# open http://localhost:8000
```

Or simply open `index.html` in a browser (Google Fonts + Three.js load from CDN, so internet is needed).

## About the designer

**Krishna Dua** — Software Engineer at Golden Tree Garments, Delhi. Builder of a
production ERP used daily by a real business (150+ features), e-commerce, AI
automation and analytics systems. When you hire this site, you work directly
with the person who designs, codes and launches it — no middlemen.

- LinkedIn: https://www.linkedin.com/in/krishna-dua-807771267/
- Portfolio: https://krishna-dua.github.io/krishna-dua-portfolio/
- GitHub: https://github.com/krishna-dua

## For the owner — remaining SEO steps

- [ ] Enable **GitHub Pages** (Settings → Pages → Deploy from branch `main`, folder `/ (root)`)
- [ ] Add the property in **Google Search Console**, submit `sitemap.xml`
- [ ] Create a **Google Business Profile** (“web designer Geeta Colony”)
- [ ] Link this site from LinkedIn + portfolio for backlinks
