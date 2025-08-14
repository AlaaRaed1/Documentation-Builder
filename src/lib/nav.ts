import type { TocItem } from './utils'

export type NavNode = { title: string; slug?: string; children?: NavNode[] }
export type Page = { title: string; format: 'adoc' | 'md'; content: string }

export function parseNavSource(src: string, pages: Record<string, Page>): NavNode[] {
  const lines = (src || '').split(/\r?\n/).filter(Boolean)
  const root: NavNode[] = []
  const stack: { level: number; children: NavNode[] }[] = [{ level: 0, children: root }]

  for (const raw of lines) {
    const m = raw.match(/^(\*+)[\s]+(.+)$/)
    if (!m) continue
    const level = m[1].length
    const rest = m[2].trim()

    let slug: string | null = null
    let title: string | null = null

    const x = rest.match(/^xref:([^\[]+)\[([^\]]+)\]/)
    if (x) {
      slug = x[1].replace(/\.(adoc|md)$/i, '')
      title = x[2]
    } else {
      title = rest
    }

    while (stack.length && stack[stack.length - 1].level >= level) stack.pop()
    const parent = stack[stack.length - 1]

    const node: NavNode = { title: title || '' }
    if (slug) {
      node.slug = slug
      if (pages[slug]?.title) node.title = pages[slug].title
    }
    node.children = []
    parent.children.push(node)
    stack.push({ level, children: node.children! })
  }
  return root
}

export function flattenNav(nav: NavNode[]): NavNode[] {
  const out: NavNode[] = []
  const walk = (items?: NavNode[]) => {
    ;(items || []).forEach((it) => {
      if (it.slug) out.push(it)
      if (it.children) walk(it.children)
    })
  }
  walk(nav)
  return out
}

export function ensureHeadingIds(container: HTMLElement): TocItem[] {
  const nodes = container.querySelectorAll('h1, h2, h3')
  const toc: TocItem[] = []
  nodes.forEach((h) => {
    if (!h.id)
      h.id = (h.textContent || '')
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
    toc.push({ id: h.id, text: h.textContent || '', level: parseInt(h.tagName.substring(1), 10) })
  })
  return toc
}
