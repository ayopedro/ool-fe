import {
  PortableText,
  type PortableTextComponents,
  type PortableTextProps,
} from '@portabletext/react';
import { NewTabIndicator } from '../../components/NewTabIndicator';

const components: PortableTextComponents = {
  types: {
    // Pictures inside the text; the query adds each one's address as `url`.
    image: ({ value }) => {
      const url = typeof value?.url === 'string' && /^https:\/\//.test(value.url) ? value.url : '';
      if (!url) return null;
      return (
        <figure className="rich-article-image">
          <img
            src={url}
            alt={typeof value.alt === 'string' ? value.alt : ''}
            loading="lazy"
            decoding="async"
          />
        </figure>
      );
    },
  },
  marks: {
    link: ({ value, children }) => {
      const href = typeof value?.href === 'string' ? value.href : '';
      if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) return <>{children}</>;
      return (
        <a className="link" href={href} target="_blank" rel="noopener noreferrer">
          {children} <NewTabIndicator />
        </a>
      );
    },
  },
};

export function RichArticle({ value }: { value: PortableTextProps['value'] }) {
  return (
    <div className="rich-article">
      <PortableText value={value} components={components} />
    </div>
  );
}
