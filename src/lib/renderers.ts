import Asciidoctor from 'asciidoctor'
import { marked } from 'marked'
import DOMPurify from 'dompurify'

const adoc = Asciidoctor() as any

function naiveAsciiDocToHtml(src: string): string {
  if (!src) return ''
  const lines = src.split(/\r?\n/)
  let out = ''
  let inCode = false
  let codeLang = ''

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

    if (/^\[source,(\w+)\]/.test(ln)) {
      codeLang = ln.match(/^\[source,(\w+)\]/)?.[1] || ''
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

export function renderMarkdown(src: string): string {
  return marked.parse(src || '', {
    gfm: true,
    breaks: true,
  }) as string
}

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
