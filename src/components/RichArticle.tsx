import { PortableText, type PortableTextComponents, type PortableTextProps } from '@portabletext/react'

const components: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href = typeof value?.href === 'string' ? value.href : ''
      if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) return <>{children}</>
      return <a className="link" href={href} target="_blank" rel="noopener noreferrer">{children}</a>
    },
  },
}

export function RichArticle({ value }: { value: PortableTextProps['value'] }) {
  return <div className="rich-article"><PortableText value={value} components={components} /></div>
}
