import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';

/** Public pages listed in the sitemap. Portal, admin and sign-in pages are left out on purpose. */
const SITEMAP_PATHS = [
  '/',
  '/about',
  '/visit',
  '/new',
  '/live',
  '/events',
  '/calendar',
  '/messages',
  '/pastors',
  '/pastors-desk',
  '/devotionals',
  '/gallery',
  '/groups',
  '/departments',
  '/fellowships',
  '/sunday-school',
  '/care',
  '/csr',
  '/counselling',
  '/prayer',
  '/help-bank',
  '/testimony',
  '/give',
  '/feedback',
  '/resources',
  '/bulletins',
  '/newsletter',
];

/**
 * Fills %SITE_URL% and %SHARE_IMAGE_URL% in index.html (share images and links need absolute URLs)
 * and writes robots.txt and sitemap.xml for the build. Set VITE_SITE_URL when the site moves to
 * its own domain.
 */
function seo(siteUrl: string, apiUrl: string | undefined): Plugin {
  const base = siteUrl.replace(/\/+$/, '');
  // The homepage hero, cropped for link previews by the API, so it follows the photo admins choose.
  // Without an API, the default hero photo.
  const api = apiUrl?.trim().replace(/\/+$/, '');
  const shareImage = api?.startsWith('https://')
    ? `${api}/settings/homepage/share-image.jpg`
    : `${base}/og-image.jpg?v=5`;
  return {
    name: 'ool-seo',
    transformIndexHtml: (html) =>
      html.replaceAll('%SITE_URL%', base).replaceAll('%SHARE_IMAGE_URL%', shareImage),
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({
        type: 'asset',
        fileName: 'robots.txt',
        source: `User-agent: *\nAllow: /\nDisallow: /portal\nDisallow: /admin\nDisallow: /studio\nDisallow: /login\nDisallow: /signup\nDisallow: /email\n\nSitemap: ${base}/sitemap.xml\n`,
      });
      this.emitFile({
        type: 'asset',
        fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${SITEMAP_PATHS.map((path) => `  <url><loc>${base}${path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`,
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), seo(env.VITE_SITE_URL || 'https://ool-fe.up.railway.app', env.VITE_API_URL)],
  };
});
