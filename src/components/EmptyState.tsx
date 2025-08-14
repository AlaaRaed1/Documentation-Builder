import React from 'react'
import { Button, Typography, Empty } from 'antd'
import { EditOutlined } from '@ant-design/icons'

const { Title, Paragraph } = Typography

interface EmptyStateProps {
  onStartAuthoring: () => void
}

export default function EmptyState({ onStartAuthoring }: EmptyStateProps) {
  return (
    <div className='empty-state'>
      <Empty
        image={Empty.PRESENTED_IMAGE_SIMPLE}
        imageStyle={{
          height: 120,
        }}
        description={
          <div>
            <Title level={3} style={{ color: '#e7ecf3', marginBottom: 16 }}>
              No documentation yet
            </Title>
            <Paragraph style={{ color: '#8c8c8c', fontSize: 16, marginBottom: 32 }}>
              Get started by creating your first page using the Author mode. You can write in AsciiDoc or Markdown format.
            </Paragraph>
            <Button type='primary' size='large' icon={<EditOutlined />} onClick={onStartAuthoring} style={{ borderRadius: 8 }}>
              Start writing
            </Button>
          </div>
        }
      />
    </div>
  )
}
