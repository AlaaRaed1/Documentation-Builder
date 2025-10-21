import React, { useEffect, useState, useRef } from 'react'
import { Input, Select, Button } from 'antd'
import { SaveOutlined } from '@ant-design/icons'
import type { Page, Section } from '../lib/types'
import { slugify } from '../lib/utils'
import ContentView from './ContentView'
import SectionSelector from './SectionSelector'
import DragDropImageUpload from './DragDropImageUpload'

const { TextArea } = Input

interface AuthorProps {
  savePage: (p: { slug?: string; title: string; format: 'adoc' | 'md'; content: string; sectionId: string }) => void
  sections: Section[]
  onCreateSection: (section: { title: string; description?: string }) => Promise<Section>
}

export default function Author({ savePage, sections, onCreateSection }: AuthorProps) {
  const [format, setFormat] = useState<'adoc' | 'md'>('adoc')
  const [title, setTitle] = useState('New Page')
  const [slug, setSlug] = useState('new-page')
  const [content, setContent] = useState('= New Page\n\nWrite AsciiDoc here...')
  const [sectionId, setSectionId] = useState(() => (sections.length > 0 ? sections[0].id : ''))
  const [isSaving, setIsSaving] = useState(false)
  const textAreaRef = useRef<any>(null)

  useEffect(() => {
    setSlug(slugify(title))
  }, [title])

  // Auto-select first section if none is selected and sections are available
  useEffect(() => {
    if (!sectionId && sections.length > 0) {
      setSectionId(sections[0].id)
    }
  }, [sections, sectionId])

  const page: Pick<Page, 'title' | 'format' | 'content'> = { title, format, content }

  const handleFormatChange = (newFormat: 'adoc' | 'md') => {
    setFormat(newFormat)
    if (newFormat === 'md' && content.startsWith('=')) {
      setContent('# ' + title + '\n\nWrite Markdown here...')
    }
    if (newFormat === 'adoc' && content.startsWith('# ')) {
      setContent('= ' + title + '\n\nWrite AsciiDoc here...')
    }
  }

  const handleImageUploaded = (url: string, position: number) => {
    // Insert image markdown/asciidoc at the specified position
    const imageMarkup = format === 'adoc' ? `image::${url}[]\n\n` : `![Image](${url})\n\n`

    const before = content.substring(0, position)
    const after = content.substring(position)
    const newContent = before + imageMarkup + after

    setContent(newContent)

    // Focus the textarea and set cursor position after the inserted image
    setTimeout(() => {
      if (textAreaRef.current && textAreaRef.current.resizableTextArea) {
        const textarea = textAreaRef.current.resizableTextArea.textArea
        if (textarea) {
          textarea.focus()
          const newCursorPosition = position + imageMarkup.length
          textarea.setSelectionRange(newCursorPosition, newCursorPosition)
        }
      }
    }, 100)
  }

  const handleSave = async () => {
    if (!title.trim()) {
      alert('Please enter a title')
      return
    }
    if (!content.trim()) {
      alert('Please enter some content')
      return
    }
    if (!sectionId) {
      alert('Please select a section')
      return
    }

    setIsSaving(true)
    try {
      savePage({ slug, title: title.trim(), format, content: content.trim(), sectionId })
      // The savePage function will automatically switch to viewer mode
    } catch (error) {
      alert('Error saving page: ' + error)
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className='author'>
      <div className='author-editor'>
        <div className='author-form'>
          <div className='author-form-row'>
            <div className='author-form-group'>
              <label className='author-label'>Title</label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder='Enter page title' size='large' />
            </div>
            <div className='author-form-group'>
              <label className='author-label'>Slug</label>
              <Input value={slug} onChange={(e) => setSlug(slugify(e.target.value))} placeholder='page-slug' size='large' />
            </div>
          </div>

          <div className='author-form-group'>
            <label className='author-label'>Format</label>
            <Select value={format} onChange={handleFormatChange} size='large' style={{ width: '100%' }}>
              <Select.Option value='adoc'>AsciiDoc</Select.Option>
              <Select.Option value='md'>Markdown</Select.Option>
            </Select>
          </div>

          <SectionSelector sections={sections} selectedSectionId={sectionId} onSectionChange={setSectionId} onCreateSection={onCreateSection} />
        </div>

        <Button type='primary' size='large' icon={<SaveOutlined />} onClick={handleSave} loading={isSaving} className='author-save-button' style={{ width: '100%' }}>
          {isSaving ? 'Saving...' : 'Save Page'}
        </Button>

        <div className='author-form-group' style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
          <label className='author-label'>Content</label>
          <DragDropImageUpload onImageUploaded={handleImageUploaded} content={content} disabled={isSaving}>
            <TextArea
              ref={textAreaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={format === 'adoc' ? 'Write AsciiDoc content here...' : 'Write Markdown content here...'}
              className='author-textarea'
            />
          </DragDropImageUpload>
        </div>
      </div>

      <div className='author-preview'>
        <div className='author-preview-header'>
          <span className='author-preview-title'>Live Preview</span>
          <span className='author-format-badge'>{format.toUpperCase()}</span>
        </div>
        <div className='author-preview-content'>
          <ContentView page={page} setToc={() => {}} />
        </div>
      </div>
    </div>
  )
}
