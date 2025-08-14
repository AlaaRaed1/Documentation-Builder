import React, { useEffect, useMemo, useState } from 'react'
import { Layout, Button, Typography, Breadcrumb, Switch, Space, Flex } from 'antd'
import { FileTextOutlined, EyeOutlined, EditOutlined } from '@ant-design/icons'
import Sidebar from './components/Sidebar'
import ContentView from './components/ContentView'
import TOC from './components/TOC'
import NextPrev from './components/NextPrev'
import Author from './components/Author'
import EmptyState from './components/EmptyState'
import { loadLS, saveLS, TocItem } from './lib/utils'
import { parseNavSource, NavNode } from './lib/nav'
import type { Page, Section, DocumentationData, CreateSectionRequest } from './lib/types'
import { mockDocumentationData } from './lib/api'

const { Header } = Layout
const { Title, Text } = Typography

// Convert mock data to the format expected by the app
const convertMockDataToAppFormat = (data: DocumentationData) => {
  const pages: Record<string, Page> = {}
  data.pages.forEach((page) => {
    pages[page.slug] = page
  })
  return pages
}

const SEED_PAGES = convertMockDataToAppFormat(mockDocumentationData)

const SEED_NAV_SOURCE = ``

// Helper function to organize pages by sections in navSource format
function organizePagesBySection(pages: Record<string, Page>, sections: Section[]): string {
  const sectionGroups: Record<string, Page[]> = {}

  // Group pages by section
  Object.values(pages).forEach((page) => {
    const sectionId = page.sectionId || 'general'
    if (!sectionGroups[sectionId]) {
      sectionGroups[sectionId] = []
    }
    sectionGroups[sectionId].push(page)
  })

  // Build navSource
  const navLines: string[] = []

  // Add sections in order
  sections.forEach((section) => {
    const pagesInSection = sectionGroups[section.id] || []
    if (pagesInSection.length > 0) {
      navLines.push(`* ${section.title}`)
      pagesInSection.forEach((page) => {
        navLines.push(`** xref:${page.slug}[${page.title}]`)
      })
    }
  })

  // Add pages without sections to a "General" section
  const generalPages = sectionGroups['general'] || []
  if (generalPages.length > 0) {
    navLines.push(`* General`)
    generalPages.forEach((page) => {
      navLines.push(`** xref:${page.slug}[${page.title}]`)
    })
  }

  return navLines.join('\n')
}

export default function App() {
  const [mode, setMode] = useState<'viewer' | 'author'>('viewer')
  const [pages, setPages] = useState<Record<string, Page>>(() => loadLS('poc_pages', SEED_PAGES))
  const [sections, setSections] = useState<Section[]>(() => mockDocumentationData.sections)
  const [navSource, setNavSource] = useState(() => loadLS('poc_nav_source', SEED_NAV_SOURCE))
  const [nav, setNav] = useState<NavNode[]>(() => parseNavSource(navSource, pages))
  const [current, setCurrent] = useState<string | null>(() => Object.keys(pages)[0] || null)
  const [toc, setToc] = useState<TocItem[]>([])

  useEffect(() => {
    saveLS('poc_pages', pages)
  }, [pages])
  useEffect(() => {
    saveLS('poc_nav_source', navSource)
  }, [navSource])

  // Update navigation whenever navSource or pages change
  useEffect(() => {
    const updatedNav = parseNavSource(navSource, pages)
    setNav(updatedNav)
  }, [navSource, pages])

  // Initialize navSource with sections if empty but pages exist
  useEffect(() => {
    if (!navSource && Object.keys(pages).length > 0) {
      const organizedNavSource = organizePagesBySection(pages, sections)
      setNavSource(organizedNavSource)
    }
  }, [navSource, pages, sections])

  function select(slug: string) {
    setCurrent(slug)
  }

  function savePage({ slug, title, format, content, sectionId }: { slug?: string; title: string; format: 'adoc' | 'md'; content: string; sectionId: string }) {
    const generatedSlug =
      slug && slug.length
        ? slug
        : title
            .toLowerCase()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-')

    const newPage: Page = {
      id: generatedSlug,
      title,
      slug: generatedSlug,
      format,
      content,
      sectionId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const updated = { ...pages, [generatedSlug]: newPage }
    setPages(updated)

    // Update navSource to include the new page in the correct section
    let updatedNavSource = navSource
    if (!navSource.includes(`xref:${generatedSlug}[`)) {
      const selectedSection = sections.find((s) => s.id === sectionId)
      const sectionTitle = selectedSection ? selectedSection.title : 'General'

      // Check if section already exists in navSource
      const sectionPattern = new RegExp(`^\\* ${sectionTitle}$`, 'm')
      const pageEntry = `** xref:${generatedSlug}[${title}]`

      if (sectionPattern.test(navSource)) {
        // Section exists, add page under it
        const lines = navSource.split('\n')
        const sectionIndex = lines.findIndex((line) => line.trim() === `* ${sectionTitle}`)

        if (sectionIndex !== -1) {
          // Find the next section or end of content to insert before
          let insertIndex = lines.length
          for (let i = sectionIndex + 1; i < lines.length; i++) {
            if (lines[i].match(/^\* /)) {
              insertIndex = i
              break
            }
          }

          lines.splice(insertIndex, 0, pageEntry)
          updatedNavSource = lines.join('\n')
        }
      } else {
        // Section doesn't exist, create it
        const newNavEntry = navSource.endsWith('\n') ? '' : navSource ? '\n' : ''
        updatedNavSource = navSource + newNavEntry + `* ${sectionTitle}\n${pageEntry}`
      }

      setNavSource(updatedNavSource)
    }

    // Update navigation with the new navSource and pages
    const updatedNav = parseNavSource(updatedNavSource, updated)
    setNav(updatedNav)

    setMode('viewer')
    setCurrent(generatedSlug)
  }

  async function createSection(section: CreateSectionRequest): Promise<Section> {
    const newSection: Section = {
      id: section.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-'),
      title: section.title,
      slug: section.title
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-'),
      description: section.description,
      order: sections.length + 1,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }

    const updatedSections = [...sections, newSection]
    setSections(updatedSections)

    // Return the new section so the Author component can use it
    return newSection
  }

  const page = current ? pages[current] : null
  const hasPages = Object.keys(pages).length > 0

  return (
    <Layout className='app'>
      <Header className='app-header'>
        <div className='header-content'>
          <div className='header-left'>
            <Space size='middle' align='center'>
              <FileTextOutlined style={{ fontSize: '24px', color: '#1890ff' }} />
              <Flex justify='start' vertical>
                <Title level={4} style={{ margin: 0, color: '#fff' }}>
                  Docs POC
                </Title>
                <Text style={{ fontSize: '12px', color: '#8c8c8c' }}>Documentation Platform</Text>
              </Flex>
            </Space>
          </div>

          <div className='header-center'>
            {hasPages && (
              <Breadcrumb>
                <Breadcrumb.Item>Documentation</Breadcrumb.Item>
                {current && pages[current] && <Breadcrumb.Item>{pages[current].title}</Breadcrumb.Item>}
              </Breadcrumb>
            )}
          </div>

          <div className='header-right'>
            <Space size='middle' align='center'>
              <span style={{ color: '#8c8c8c', fontSize: '14px' }}>Mode:</span>
              <Switch
                checked={mode === 'author'}
                onChange={(checked) => setMode(checked ? 'author' : 'viewer')}
                checkedChildren={<EditOutlined />}
                unCheckedChildren={<EyeOutlined />}
                style={{ backgroundColor: mode === 'author' ? '#1890ff' : undefined }}
              />
              <span style={{ color: '#fff', fontSize: '14px', minWidth: '60px' }}>{mode === 'author' ? 'Author' : 'Viewer'}</span>
            </Space>
          </div>
        </div>
      </Header>
      {mode === 'author' ? (
        <div className='content-wrap author-mode'>
          <Author savePage={savePage} sections={sections} onCreateSection={createSection} />
        </div>
      ) : hasPages ? (
        <div className='content-wrap'>
          <Sidebar nav={nav} currentSlug={current} onSelect={select} />
          <main className='content'>
            <ContentView page={page} setToc={setToc} />
            <NextPrev nav={nav} currentSlug={current} onSelect={select} />
          </main>
          <TOC toc={toc} />
        </div>
      ) : (
        <main className='content'>
          <EmptyState onStartAuthoring={() => setMode('author')} />
        </main>
      )}
    </Layout>
  )
}
