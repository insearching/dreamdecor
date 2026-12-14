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

The inquiry form stores images on Hostinger and sends the inquiry metadata plus protected view links to the Apps Script receiver in `google-apps-script/Code.gs`.

1. Create a private Google Sheet with a tab named `Inquiries`.
2. Deploy `hostinger/api/submit-inquiry.php` and `hostinger/api/view-file.php` under the same public site, with `hostinger/private-storage/` writable by PHP and inaccessible to direct HTTP requests.
3. Configure the PHP environment variables `DREAMDECOR_APPS_SCRIPT_URL`, `DREAMDECOR_PRIVATE_STORAGE` (optional), `DREAMDECOR_VIEW_BASE_URL` (recommended, ending in `/api/view-file.php?token=`), and `DREAMDECOR_ALLOWED_ORIGIN` only when the frontend uses another origin. Do not put Apps Script credentials in frontend code.
4. Deploy the script as a Web app executed as the owner, accessible to anyone.
5. In the Apps Script editor, run `authorizeEmail` once and approve the requested permissions. The script uses `MailApp` to notify `ownerEmail` after a row is saved.
6. Update the Apps Script deployment after every `Code.gs` change. The PHP endpoint calls that deployment server-to-server.

Each successful form submission appends the inquiry to the sheet and sends the owner an email with the submitted details and tokenized image links. `Uploaded files` contains one clickable `view-file.php?token=...` link per line, alongside `Attachment count` and `Upload status`. If Apps Script fails, PHP deletes the just-created inquiry directory and returns an error to the browser.

The Sheet must remain private. The storage directory must remain private; only the token endpoint may serve image bytes inline. The public site receives no Google credentials.

The Hostinger workflow publishes the contents of `dist/` plus `hostinger/` to the `release` branch root. Configure Hostinger to serve that published root. The GitHub Pages workflow remains separate and does not provide the PHP API.

