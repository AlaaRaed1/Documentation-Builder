import React, { useEffect, useMemo, useRef } from 'react'
import type { Page } from '../lib/nav'
import { renderAsciiDoc, renderMarkdown, sanitize } from '../lib/renderers'
import { ensureHeadingIds } from '../lib/nav'
import type { TocItem } from '../lib/utils'

type Props = {
  page: Page | null
  setToc: (toc: TocItem[]) => void
}

export default function ContentView({ page, setToc }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const html = useMemo(() => {
    if (!page) return '<p class="small">Select a page from the left.</p>'
    const raw = page.format === 'adoc' ? renderAsciiDoc(page.content) : renderMarkdown(page.content)
    return sanitize(raw)
  }, [page])

  useEffect(() => {
    if (ref.current) {
      const toc = ensureHeadingIds(ref.current)
      setToc(toc)
    }
  }, [html, page, setToc])

  return (
    <div className='doc' ref={ref}>
      <div dangerouslySetInnerHTML={{ __html: html }} />
    </div>
  )
}
