import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';
import { publicPages, publicTitle } from './src/common/seo/publicPages.ts';

/** Public pages listed in the sitemap. Portal, admin and sign-in pages are left out on purpose. */
const SITEMAP_PATHS = [
  '/',
  '/about',
  '/visit',
  '/new',
  '/connect',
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
  '/declarations',
  '/hymns',
  '/bulletins',
  '/newsletter',
];

const escapeAttribute = (value: string) =>
  value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** Replaces what sits between the two halves of `tag` (a meta tag's content, the title's text). */
function setHead(html: string, tag: RegExp, value: string) {
  if (!tag.test(html)) throw new Error(`ool-seo: ${tag} is missing from index.html`);
  return html.replace(tag, (_, start: string, end: string) => start + escapeAttribute(value) + end);
}

const metaTag = (attribute: 'name' | 'property', key: string) =>
  new RegExp(`(<meta\\s+${attribute}="${key}"\\s+content=")[^"]*(")`);

/**
 * The built index.html with one public page's title, description, share tags and canonical link,
 * so crawlers and link previews that don't run JavaScript see that page, not the homepage.
 */
function pageHtml(html: string, base: string, path: string) {
  const [name, description] = publicPages[path];
  const title = publicTitle(path, name);
  const url = `${base}${path}`;
  const tags: [RegExp, string][] = [
    [/(<title>)[^<]*(<\/title>)/, title],
    [/(<link\s+rel="canonical"\s+href=")[^"]*(")/, url],
    [metaTag('property', 'og:url'), url],
    [metaTag('property', 'og:title'), title],
    [metaTag('name', 'twitter:title'), title],
    [metaTag('name', 'description'), description],
    [metaTag('property', 'og:description'), description],
    [metaTag('name', 'twitter:description'), description],
  ];
  return tags.reduce((page, [tag, value]) => setHead(page, tag, value), html);
}

/**
 * Fills %SITE_URL% and %SHARE_IMAGE_URL% in index.html (share images and links need absolute URLs)
 * and writes robots.txt, sitemap.xml and, for each other page in the sitemap, a copy of index.html
 * with that page's head tags (about/index.html). _redirects has Railway serve /about from that
 * file; its rules apply only when no file matches, and every other path still gets index.html.
 * Defaults to the church's domain, rccgsouthampton.org; set VITE_SITE_URL to use another.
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
    generateBundle: {
      // Runs after Vite has added the built index.html to the bundle.
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html'];
        if (index?.type !== 'asset')
          throw new Error('ool-seo: index.html is missing from the build');
        const pages = SITEMAP_PATHS.filter((path) => path !== '/');
        for (const path of pages)
          this.emitFile({
            type: 'asset',
            fileName: `${path.slice(1)}/index.html`,
            source: pageHtml(String(index.source), base, path),
          });
        this.emitFile({
          type: 'asset',
          fileName: '_redirects',
          source: `${pages.map((path) => `${path} ${path}/index.html 200`).join('\n')}\n/* /index.html 200\n`,
        });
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
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [react(), seo(env.VITE_SITE_URL || 'https://rccgsouthampton.org', env.VITE_API_URL)],
  };
});
