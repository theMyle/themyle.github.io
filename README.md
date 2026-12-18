# Portfolio Site (Static)

A simple static portfolio website for **John Kyle J. Desamparo**.

This project is plain HTML/CSS/JS, so there is no build step. It is ready to host as a static site, including on **GitHub Pages**.

## Project structure

```text
.
├── index.html          # Main page content
├── styles.css          # Site styling
├── script.js           # Small UI behavior (mobile menu, carousels, footer year)
├── images/             # Profile photo and project screenshots
└── resources/
    ├── cv-summary.md   # Portfolio/CV content draft
    └── sites.md        # Project links
```

## Run locally

You can open `index.html` directly in a browser, but the recommended way is to serve the folder so relative paths and images behave like a real website.

Using **Bun**:

```bash
bunx serve . -l 8000
```

Then open: `http://localhost:8000`

If port `8000` is busy:

```bash
bunx serve . -l 8080
```

## Edit content

- Main page text/sections: `index.html`
- Styles/colors/layout: `styles.css`
- Images: `images/`
- Source content/notes: `resources/cv-summary.md`

## Deploying

This is a static site, so you can deploy it as-is.

For **GitHub Pages**:
1. Push the repo to GitHub.
2. In the GitHub repo, go to **Settings → Pages**.
3. Set the source to the branch you want to publish, usually `main`, and the folder to `/ (root)`.
4. Save. GitHub will publish the site.

## Notes

- The site uses relative asset paths like `./styles.css` and `./images/profile.jpg`.
- If you move or rename images, update the `src` paths in `index.html`.

## Customize next

- Add more project cards/details in `index.html`
- Add a resume PDF download button
- Add contact form / analytics (optional)
