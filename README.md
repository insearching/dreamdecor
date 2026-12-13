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

## Inquiry storage

The inquiry form is wired for a private Google Sheet through the Apps Script receiver in `google-apps-script/Code.gs`.

1. Create a private Google Sheet with a tab named `Inquiries`.
2. Create a private Drive folder for inquiry uploads.
3. Paste the Sheet ID and folder ID into `google-apps-script/Code.gs`. The folder ID is required for submissions with attachments.
4. Deploy the script as a Web app executed as the owner, accessible to anyone.
5. Paste the deployed Web app URL into `window.DREAMDECOR_INQUIRY_ENDPOINT` in `dist/index.html`.

The Sheet and upload folder must remain owner-only. The public site receives no Google credentials and only submits inquiry data to the Web app endpoint.

