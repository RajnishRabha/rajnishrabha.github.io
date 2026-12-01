# Rajnish Rabha — 3D Architectural Visualization Portfolio

A dynamic, editorial 3D architectural visualization portfolio website inspired by [zenitstudio.webflow.io](https://zenitstudio.webflow.io/) and populated with all **31 projects**, high-resolution render plates, **5 embedded 3D walkthrough films**, and profile details from [behance.net/rajnishrabha](https://www.behance.net/rajnishrabha).

## Structure
- `index.html` — Single-page editorial layout (Hero, Artist Statement, Geometric Reveal Showcases, 4-Column Accordion Strip, Walkthrough Films, 31-Project Archive, `01–05` Interactive Workflow, Contact Footer, and Case Study / Lightbox Modals)
- `css/styles.css` — Responsive gallery styling, grayscale-to-color accordion hover, reveal masks, and modal/lightbox styles
- `js/portfolio-data.js` — Structured catalog of all 31 Behance projects, image URLs, and Adobe CCV walkthrough video embeds
- `js/app.js` — Dynamic filtering by typology and 3D engine, live search, Grid/Index toggle, workflow preview swap, video/plate modal, and keyboard-navigable lightbox
- `.nojekyll` & `.github/workflows/pages.yml` — Zero-build GitHub Pages deployment setup

## Publish on GitHub Pages
1. Create a new public repository on GitHub (e.g., `rajnishrabha.github.io` or `archviz-portfolio`).
2. Upload all files and folders (`index.html`, `css/`, `js/`, `.nojekyll`, `.github/`, `README.md`) to the `main` branch (or push via Git).
3. In your GitHub repository, open **Settings → Pages**:
   - Under **Build and deployment → Source**, choose **GitHub Actions** (uses `.github/workflows/pages.yml`) or **Deploy from a branch** (`main` / `(root)`).
4. Once deployment finishes, your live portfolio URL will appear at the top of **Settings → Pages**.
