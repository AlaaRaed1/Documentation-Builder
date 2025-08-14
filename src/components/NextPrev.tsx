import React, { useMemo } from 'react'
import type { NavNode } from '../lib/nav'
import { flattenNav } from '../lib/nav'

export default function NextPrev({ nav, currentSlug, onSelect }: { nav: NavNode[]; currentSlug: string | null; onSelect: (s: string) => void }) {
  const flat = useMemo(() => flattenNav(nav), [nav])
  const idx = flat.findIndex((n) => n.slug === currentSlug)
  const prev = idx > 0 ? flat[idx - 1] : null
  const next = idx >= 0 && idx < flat.length - 1 ? flat[idx + 1] : null

  // Don't render anything if current page is not found or if there's no prev/next
  if (idx === -1 || (!prev && !next)) return null

  return (
    <div className='footer-nav'>
      {prev && (
        <a
          href='#'
          className='nextprev prev-nav'
          onClick={(e) => {
            e.preventDefault()
            onSelect(prev.slug!)
          }}
        >
          <div className='np-arrow prev-arrow'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path d='M15 18L9 12L15 6' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
            </svg>
          </div>
          <div className='np-content'>
            <div className='np-label'>Previous</div>
            <div className='np-title'>{prev.title || prev.slug}</div>
          </div>
        </a>
      )}
      {next && (
        <a
          href='#'
          className='nextprev next-nav'
          onClick={(e) => {
            e.preventDefault()
            onSelect(next.slug!)
          }}
        >
          <div className='np-content'>
            <div className='np-label'>Next</div>
            <div className='np-title'>{next.title || next.slug}</div>
          </div>
          <div className='np-arrow next-arrow'>
            <svg width='20' height='20' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
              <path d='M9 18L15 12L9 6' stroke='currentColor' strokeWidth='2' strokeLinecap='round' strokeLinejoin='round' />
            </svg>
          </div>
        </a>
      )}
    </div>
  )
}
