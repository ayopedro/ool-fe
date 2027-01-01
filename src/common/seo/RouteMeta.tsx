import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { metaFor } from './pageMeta';

function setMeta(selector: string, attribute: 'name' | 'property', key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.content = content;
}

/** Keeps the page title, description, share tags and canonical link in step with the route. */
export function RouteMeta() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = metaFor(pathname);
    document.title = meta.title;
    setMeta('meta[name="description"]', 'name', 'description', meta.description);
    setMeta('meta[property="og:title"]', 'property', 'og:title', meta.title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', meta.description);
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', meta.title);
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', meta.description);
    setMeta(
      'meta[name="robots"]',
      'name',
      'robots',
      meta.private ? 'noindex, nofollow' : 'index, follow',
    );
    const canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    // The build writes the site's own address into the canonical link, so keep that domain even
    // when the page is opened on another one (such as the Railway address).
    const origin = canonical ? new URL(canonical.href).origin : window.location.origin;
    const url = `${origin}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
    setMeta('meta[property="og:url"]', 'property', 'og:url', url);
    if (canonical) canonical.href = url;
  }, [pathname]);
  return null;
}
