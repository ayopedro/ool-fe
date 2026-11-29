import { PortableText, type PortableTextComponents, type PortableTextProps } from '@portabletext/react'
import { NewTabIndicator } from './NewTabIndicator'

const components: PortableTextComponents = {
  marks: {
    link: ({ value, children }) => {
      const href = typeof value?.href === 'string' ? value.href : ''
      if (!/^https?:\/\//i.test(href) && !/^mailto:/i.test(href)) return <>{children}</>
      return <a className="link" href={href} target="_blank" rel="noopener noreferrer">{children} <NewTabIndicator /></a>
    },
  },
}

export function RichArticle({ value }: { value: PortableTextProps['value'] }) {
  return <div className="rich-article"><PortableText value={value} components={components} /></div>
}
