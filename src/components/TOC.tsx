import React, { useEffect, useState } from 'react'
import type { TocItem } from '../lib/utils'

export default function TOC({ toc }: { toc: TocItem[] }) {
  const [activeId, setActiveId] = useState<string>('')

  useEffect(() => {
    if (!toc || !toc.length) return

    const observer = new IntersectionObserver(
      (entries) => {
        // Find the first heading that's in view
        const visibleEntry = entries.find((entry) => entry.isIntersecting)
        if (visibleEntry) {
          setActiveId(visibleEntry.target.id)
        } else {
          // If no headings are in view, find the closest one above
          const allHeadings: HTMLElement[] = []
          toc.forEach((t) => {
            const element = document.getElementById(t.id)
            if (element) {
              allHeadings.push(element)
            }
          })

          const scrollTop = document.querySelector('main.content')?.scrollTop || 0

          let closestHeading: HTMLElement | null = null
          let closestDistance = Infinity

          for (const heading of allHeadings) {
            const rect = heading.getBoundingClientRect()
            const container = document.querySelector('main.content')
            if (container) {
              const containerRect = container.getBoundingClientRect()
              const relativeTop = rect.top - containerRect.top + container.scrollTop

              if (relativeTop <= scrollTop + 100 && scrollTop - relativeTop < closestDistance) {
                closestDistance = scrollTop - relativeTop
                closestHeading = heading
              }
            }
          }

          if (closestHeading) {
            setActiveId(closestHeading.id)
          }
        }
      },
      {
        root: document.querySelector('main.content'),
        rootMargin: '-20% 0px -60% 0px',
        threshold: 0,
      }
    )

    // Observe all headings
    toc.forEach((tocItem) => {
      const element = document.getElementById(tocItem.id)
      if (element) {
        observer.observe(element)
      }
    })

    return () => {
      observer.disconnect()
    }
  }, [toc])

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const element = document.getElementById(id)
    const container = document.querySelector('main.content')

    if (element && container) {
      const containerRect = container.getBoundingClientRect()
      const elementRect = element.getBoundingClientRect()
      const scrollTop = container.scrollTop + (elementRect.top - containerRect.top) - 80

      container.scrollTo({
        top: scrollTop,
        behavior: 'smooth',
      })

      setActiveId(id)
    }
  }

  if (!toc || !toc.length)
    return (
      <aside className='toc'>
        <h4>On this page</h4>
        <div className='small'>No headings</div>
      </aside>
    )

  return (
    <aside className='toc'>
      <h4>On this page</h4>
      <ul>
        {toc.map((t, i) => (
          <li key={i} style={{ marginLeft: (t.level - 1) * 12 }}>
            <a href={'#' + t.id} className={activeId === t.id ? 'active' : ''} onClick={(e) => handleClick(e, t.id)}>
              {t.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  )
}
