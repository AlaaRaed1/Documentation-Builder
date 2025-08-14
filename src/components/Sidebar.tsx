import React from 'react'
import type { NavNode, Page } from '../lib/nav'

type Props = {
  nav: NavNode[]
  currentSlug: string | null
  onSelect: (slug: string) => void
}

export default function Sidebar({ nav, currentSlug, onSelect }: Props) {
  const renderItems = (items?: NavNode[], level = 0) => (
    <ul>
      {(items || []).map((it, idx) =>
        'slug' in it && it.slug ? (
          <li key={level + '-' + idx}>
            <a
              href='#'
              className={'item' + (currentSlug === it.slug ? ' active' : '')}
              onClick={(e) => {
                e.preventDefault()
                onSelect(it.slug!)
              }}
            >
              {it.title || it.slug}
            </a>
            {it.children && it.children.length ? renderItems(it.children, level + 1) : null}
          </li>
        ) : (
          <React.Fragment key={level + '-' + idx}>
            <div className='section'>{it.title || 'Section'}</div>
            {it.children && it.children.length ? renderItems(it.children, level + 1) : null}
          </React.Fragment>
        )
      )}
    </ul>
  )

  return <nav className='sidebar'>{renderItems(nav)}</nav>
}
