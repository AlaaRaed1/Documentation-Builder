/**
 * @fileoverview Navigation and table of contents utilities
 *
 * This module provides functions for parsing navigation sources, managing navigation trees,
 * and generating table of contents from HTML content.
 *
 * @module nav
 */

import type { TocItem } from './utils'

/**
 * Represents a node in the navigation tree structure
 */
export type NavNode = { title: string; slug?: string; children?: NavNode[] }

/**
 * Represents a page with its content and format information
 */
export type Page = { title: string; format: 'adoc' | 'md'; content: string }

/**
 * Parses a navigation source file and builds a hierarchical navigation tree
 *
 * This function parses a text file containing navigation structure using asterisk-based
 * indentation to represent hierarchy levels. It supports AsciiDoc xref syntax for linking
 * to pages.
 *
 * @param src - The navigation source text (asterisk-based hierarchy)
 * @param pages - Record of available pages indexed by slug
 * @returns Array of navigation nodes representing the hierarchical structure
 *
 * @example
 * ```typescript
 * const navSource = `
 * * Introduction
 * ** xref:getting-started[Getting Started]
 * ** xref:installation[Installation]
 * * Advanced Topics
 * ** xref:configuration[Configuration]
 * `
 * const nav = parseNavSource(navSource, pages)
 * ```
 */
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

/**
 * Flattens a hierarchical navigation tree into a linear array
 *
 * This function traverses the navigation tree and extracts all nodes that have
 * a slug (i.e., actual pages) into a flat array, maintaining the order of traversal.
 *
 * @param nav - Array of navigation nodes to flatten
 * @returns Flat array of navigation nodes with slugs
 *
 * @example
 * ```typescript
 * const flatNav = flattenNav(navigationTree)
 * // Returns: [{ title: 'Getting Started', slug: 'getting-started' }, ...]
 * ```
 */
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

/**
 * Ensures all heading elements have unique IDs and generates a table of contents
 *
 * This function processes an HTML container element, ensuring all h1, h2, and h3
 * headings have unique IDs. If an ID is missing, it generates one based on the
 * heading text. It also creates a table of contents array from the headings.
 *
 * @param container - The HTML element containing the content with headings
 * @returns Array of table of contents items with ID, text, and heading level
 *
 * @example
 * ```typescript
 * const toc = ensureHeadingIds(document.querySelector('.content'))
 * // Returns: [{ id: 'introduction', text: 'Introduction', level: 1 }, ...]
 * ```
 */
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
