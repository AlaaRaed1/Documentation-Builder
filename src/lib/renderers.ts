/**
 * @fileoverview Content rendering utilities for converting AsciiDoc and Markdown to HTML
 *
 * This module provides functions to convert AsciiDoc and Markdown content to HTML,
 * with fallback rendering capabilities and HTML sanitization for security.
 *
 * @module renderers
 */

import Asciidoctor from 'asciidoctor'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

/** Asciidoctor instance for converting AsciiDoc to HTML */
const adoc = Asciidoctor() as any

/**
 * Naive AsciiDoc to HTML converter that handles basic syntax
 *
 * This is a fallback renderer that converts simple AsciiDoc syntax to HTML
 * when the main Asciidoctor library fails. It handles:
 * - Headers (h1-h4)
 * - Code blocks (delimited by ----)
 * - Paragraphs
 *
 * @param src - The AsciiDoc source text to convert
 * @returns HTML string representation of the AsciiDoc content
 *
 * @example
 * ```typescript
 * const html = naiveAsciiDocToHtml('= Title\n\nSome content')
 * // Returns: '<h1>Title</h1><p>Some content</p>'
 * ```
 */
function naiveAsciiDocToHtml(src: string): string {
  if (!src) return ''
  const lines = src.split(/\r?\n/)
  let out = ''
  let inCode = false

  for (const ln of lines) {
    if (/^----\s*$/.test(ln)) {
      inCode = !inCode
      if (inCode) {
        out += '<pre><code>'
      } else {
        out += '</code></pre>'
      }
      continue
    }

    if (inCode) {
      out += ln.replace(/</g, '&lt;').replace(/>/g, '&gt;') + '\n'
      continue
    }

    if (/^=\s+/.test(ln)) out += '<h1>' + ln.replace(/^=\s+/, '') + '</h1>'
    else if (/^==\s+/.test(ln)) out += '<h2>' + ln.replace(/^==\s+/, '') + '</h2>'
    else if (/^===\s+/.test(ln)) out += '<h3>' + ln.replace(/^===\s+/, '') + '</h3>'
    else if (/^====\s+/.test(ln)) out += '<h4>' + ln.replace(/^====\s+/, '') + '</h4>'
    else if (/^\s*$/.test(ln)) out += ''
    else out += '<p>' + ln + '</p>'
  }
  return out
}

/**
 * Converts AsciiDoc content to HTML using the Asciidoctor library
 *
 * This function attempts to convert AsciiDoc using the full Asciidoctor library
 * with syntax highlighting and proper formatting. If the conversion fails,
 * it falls back to the naive renderer.
 *
 * @param src - The AsciiDoc source text to convert
 * @returns HTML string with proper AsciiDoc formatting and syntax highlighting
 *
 * @example
 * ```typescript
 * const html = renderAsciiDoc('= Document Title\n\n== Section\n\nContent here')
 * ```
 */
export function renderAsciiDoc(src: string): string {
  try {
    return adoc.convert(src || '', {
      safe: 'safe',
      attributes: {
        showtitle: true,
        'source-highlighter': 'highlightjs',
        'highlightjs-theme': 'github-dark',
        icons: 'font',
        'data-uri': true,
        stylesheet: '!',
        stylesdir: '!',
        linkcss: '!',
        copycss: '!',
      },
    }) as string
  } catch {
    return naiveAsciiDocToHtml(src || '') + '<div class="small" style="margin-top:8px;color:#8892a6">[AsciiDoc fallback renderer in use]</div>'
  }
}

/**
 * Converts Markdown content to HTML using the marked library
 *
 * This function converts Markdown syntax to HTML with GitHub Flavored Markdown (GFM)
 * support and automatic line breaks.
 *
 * @param src - The Markdown source text to convert
 * @returns HTML string representation of the Markdown content
 *
 * @example
 * ```typescript
 * const html = renderMarkdown('# Title\n\n**Bold text** and *italic text*')
 * ```
 */
export function renderMarkdown(src: string): string {
  return marked.parse(src || '', {
    gfm: true,
    breaks: true,
  }) as string
}

/**
 * Sanitizes HTML content to prevent XSS attacks
 *
 * This function removes potentially dangerous HTML tags and attributes
 * while preserving safe content formatting. It uses DOMPurify for
 * comprehensive sanitization.
 *
 * @param html - The HTML string to sanitize
 * @returns Sanitized HTML string safe for rendering in the browser
 *
 * @example
 * ```typescript
 * const safeHtml = sanitize('<p>Safe content</p><script>alert("xss")</script>')
 * // Returns: '<p>Safe content</p>' (script tag removed)
 * ```
 */
export function sanitize(html: string): string {
  try {
    return DOMPurify.sanitize(html, {
      ALLOWED_TAGS: [
        'h1',
        'h2',
        'h3',
        'h4',
        'h5',
        'h6',
        'p',
        'br',
        'hr',
        'ul',
        'ol',
        'li',
        'dl',
        'dt',
        'dd',
        'table',
        'thead',
        'tbody',
        'tr',
        'th',
        'td',
        'blockquote',
        'pre',
        'code',
        'em',
        'strong',
        'del',
        'ins',
        'a',
        'img',
        'div',
        'span',
        'section',
        'article',
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'title', 'class', 'id', 'target'],
    })
  } catch {
    return html
  }
}
