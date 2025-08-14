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

  return (
    <nav className='sidebar'>
      <div className='sidebar-header'>
        <div className='sidebar-title'>
          <svg width='16' height='16' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
            <path
              d='M3 9L12 2L21 9V20C21 20.5304 20.7893 21.0391 20.4142 21.4142C20.0391 21.7893 19.5304 22 19 22H5C4.46957 22 3.96086 21.7893 3.58579 21.4142C3.21071 21.0391 3 20.5304 3 20V9Z'
              stroke='currentColor'
              strokeWidth='2'
              strokeLinecap='round'
              strokeLinejoin='round'
            />
            <path d='M9 22V12H15V22' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
          </svg>
          <span>Documentation</span>
        </div>
      </div>
      {renderItems(nav)}
    </nav>
  )
}
