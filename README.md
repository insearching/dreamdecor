# DreamDecor

DreamDecor by Uliana is a responsive static website for an event-decor studio in Chicago.

## Local preview

The site is already built in `dist/`. Serve that directory with any static file server, for example:

```bash
python3 -m http.server 8000 --directory dist
```

Then open <http://localhost:8000>.

## Deployment

Pushes to `main` automatically deploy `dist/` to GitHub Pages through the workflow in `.github/workflows/deploy-pages.yml`.

The quote form is currently a front-end/static-site experience; connecting submissions to an email or backend service is a separate production step.
