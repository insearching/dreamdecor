# Agent instructions

## Deployment and cache busting

- This is a static site. The deployable site is the `dist/` directory.
- When changing a CSS or JavaScript file, change its cache-busting version in `dist/index.html` (for example, `styles.css?rev=YYYYMMDD-N`), or use a new versioned filename.
- Never publish changed CSS or JavaScript under the same URL and assume browsers/CDNs will refresh it immediately.
- Prefer versioned filenames for important production assets when the hosting/CDN cache is aggressive, such as `overrides.v20261214.css`.
- Keep `index.html` revalidated or short-lived in the hosting/CDN cache. Versioned CSS and JavaScript files may use long-lived caching.
- After deployment, verify the live asset URL returns HTTP 200 and contains the new rule or code. Test once with an incognito window or a hard refresh.
- If a visual change appears missing in production, check the browser Network panel and the computed styles before changing the implementation. A stale stylesheet can make correct source code appear broken.

## Deployment workflow

- The GitHub Actions workflow publishes `dist/` to the `release` branch root. Hosting must serve that published root.
- Keep the referenced files and their paths case-sensitive and consistent with the files in `dist/`.
