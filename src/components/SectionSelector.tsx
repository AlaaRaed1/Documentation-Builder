import React, { useState } from 'react'
import { Select, Button, Card, Input, Space } from 'antd'
import { PlusOutlined, HomeOutlined } from '@ant-design/icons'
import type { Section } from '../lib/types'

const { TextArea } = Input

interface SectionSelectorProps {
  sections: Section[]
  selectedSectionId: string
  onSectionChange: (sectionId: string) => void
  onCreateSection: (section: { title: string; description?: string }) => Promise<Section>
}

export default function SectionSelector({ sections, selectedSectionId, onSectionChange, onCreateSection }: SectionSelectorProps) {
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newSectionTitle, setNewSectionTitle] = useState('')
  const [newSectionDescription, setNewSectionDescription] = useState('')
  const [isCreating, setIsCreating] = useState(false)

  const handleCreateSection = async () => {
    if (!newSectionTitle.trim()) {
      alert('Please enter a section title')
      return
    }

    setIsCreating(true)
    try {
      const newSection = await onCreateSection({
        title: newSectionTitle.trim(),
        description: newSectionDescription.trim() || undefined,
      })

      // Auto-select the newly created section
      if (newSection) {
        onSectionChange(newSection.id)
      }

      // Reset form
      setNewSectionTitle('')
      setNewSectionDescription('')
      setShowCreateForm(false)
    } catch (error) {
      alert('Error creating section: ' + error)
    } finally {
      setIsCreating(false)
    }
  }

  const selectedSection = sections.find((s) => s.id === selectedSectionId)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#e7ecf3' }}>
          <HomeOutlined />
          Section
        </label>
        <Button size='small' icon={<PlusOutlined />} onClick={() => setShowCreateForm(!showCreateForm)}>
          {showCreateForm ? 'Cancel' : 'New Section'}
        </Button>
      </div>

      {showCreateForm ? (
        <Card size='small' style={{ marginBottom: 16 }}>
          <Space direction='vertical' size='small' style={{ width: '100%' }}>
            <Input placeholder='Section title' value={newSectionTitle} onChange={(e) => setNewSectionTitle(e.target.value)} />
            <TextArea placeholder='Section description (optional)' value={newSectionDescription} onChange={(e) => setNewSectionDescription(e.target.value)} rows={2} />
            <Button type='primary' size='small' onClick={handleCreateSection} loading={isCreating} style={{ width: '100%' }}>
              {isCreating ? 'Creating...' : 'Create Section'}
            </Button>
          </Space>
        </Card>
      ) : (
        <div>
          <Select value={selectedSectionId || undefined} onChange={onSectionChange} placeholder='Select a section...' style={{ width: '100%' }} size='large'>
            {sections.map((section) => (
              <Select.Option key={section.id} value={section.id}>
                {section.title}
              </Select.Option>
            ))}
          </Select>

          {selectedSection && (
            <Card size='small' style={{ marginTop: 8 }}>
              <div style={{ fontSize: '14px', fontWeight: 500, marginBottom: 4 }}>{selectedSection.title}</div>
              {selectedSection.description && <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{selectedSection.description}</div>}
            </Card>
          )}
        </div>
      )}
    </div>
  )
}
