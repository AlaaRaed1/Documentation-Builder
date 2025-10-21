import React, { useRef, useState, useCallback, useEffect } from 'react'
import { message } from 'antd'
import { PictureOutlined, LoadingOutlined } from '@ant-design/icons'
import { apiService } from '../lib/api'

interface DragDropImageUploadProps {
  onImageUploaded: (url: string, position: number) => void
  content: string
  disabled?: boolean
  children: React.ReactElement
}

interface DropZone {
  start: number
  end: number
  element: HTMLElement
}

export default function DragDropImageUpload({ onImageUploaded, content, disabled = false, children }: DragDropImageUploadProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [isDragOver, setIsDragOver] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [dropZone, setDropZone] = useState<DropZone | null>(null)
  const [dragPosition, setDragPosition] = useState<{ x: number; y: number } | null>(null)

  // Check if file is an image
  const isImageFile = (file: File): boolean => {
    return file.type.startsWith('image/')
  }

  // Get cursor position from mouse coordinates
  const getCursorPositionFromMouse = useCallback(
    (event: DragEvent): number => {
      if (!containerRef.current) return 0

      const container = containerRef.current
      const textarea = container.querySelector('textarea') as HTMLTextAreaElement
      if (!textarea) return 0

      const rect = textarea.getBoundingClientRect()
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top

      // Create a temporary element to measure text dimensions
      const temp = document.createElement('div')
      temp.style.cssText = window.getComputedStyle(textarea, null).cssText
      temp.style.height = 'auto'
      temp.style.width = textarea.offsetWidth + 'px'
      temp.style.position = 'absolute'
      temp.style.visibility = 'hidden'
      temp.style.whiteSpace = 'pre-wrap'
      temp.style.wordWrap = 'break-word'
      temp.style.overflow = 'hidden'
      document.body.appendChild(temp)

      // Find the line number
      const lineHeight = parseInt(window.getComputedStyle(textarea).lineHeight) || 20
      const lineNumber = Math.floor(y / lineHeight)

      // Get text up to the line
      const lines = content.split('\n')
      let charCount = 0
      for (let i = 0; i < lineNumber && i < lines.length; i++) {
        charCount += lines[i].length + 1 // +1 for newline
      }

      // Add position within the line
      const currentLine = lines[lineNumber] || ''
      const charWidth = temp.offsetWidth / currentLine.length || 8
      const charInLine = Math.floor(x / charWidth)
      charCount += Math.min(charInLine, currentLine.length)

      document.body.removeChild(temp)
      return Math.max(0, Math.min(charCount, content.length))
    },
    [content]
  )

  // Handle drag over
  const handleDragOver = useCallback(
    (event: DragEvent) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled) return

      setIsDragOver(true)
      setDragPosition({ x: event.clientX, y: event.clientY })

      // Update drop zone
      const position = getCursorPositionFromMouse(event)
      if (containerRef.current) {
        setDropZone({
          start: position,
          end: position,
          element: containerRef.current,
        })
      }
    },
    [disabled, getCursorPositionFromMouse]
  )

  // Handle drag leave
  const handleDragLeave = useCallback((event: DragEvent) => {
    event.preventDefault()
    event.stopPropagation()

    // Only set drag over to false if we're leaving the container completely
    if (containerRef.current && !containerRef.current.contains(event.relatedTarget as Node)) {
      setIsDragOver(false)
      setDropZone(null)
      setDragPosition(null)
    }
  }, [])

  // Handle drop
  const handleDrop = useCallback(
    async (event: DragEvent) => {
      event.preventDefault()
      event.stopPropagation()

      if (disabled) return

      setIsDragOver(false)
      setDropZone(null)
      setDragPosition(null)

      const files = Array.from(event.dataTransfer?.files || [])
      const imageFiles = files.filter(isImageFile)

      if (imageFiles.length === 0) {
        message.warning('Please drop an image file')
        return
      }

      if (imageFiles.length > 1) {
        message.warning('Please drop only one image at a time')
        return
      }

      const file = imageFiles[0]
      const position = getCursorPositionFromMouse(event)

      setIsUploading(true)
      try {
        const result = await apiService.uploadImage(file)
        onImageUploaded(result.url, position)
        message.success('Image uploaded successfully')
      } catch (error) {
        console.error('Upload failed:', error)
        message.error('Failed to upload image. Please try again.')
      } finally {
        setIsUploading(false)
      }
    },
    [disabled, getCursorPositionFromMouse, onImageUploaded]
  )

  // Add event listeners to the container
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const handleDragOverEvent = (e: Event) => handleDragOver(e as DragEvent)
    const handleDragLeaveEvent = (e: Event) => handleDragLeave(e as DragEvent)
    const handleDropEvent = (e: Event) => handleDrop(e as DragEvent)

    container.addEventListener('dragover', handleDragOverEvent)
    container.addEventListener('dragleave', handleDragLeaveEvent)
    container.addEventListener('drop', handleDropEvent)

    return () => {
      container.removeEventListener('dragover', handleDragOverEvent)
      container.removeEventListener('dragleave', handleDragLeaveEvent)
      container.removeEventListener('drop', handleDropEvent)
    }
  }, [handleDragOver, handleDragLeave, handleDrop])

  return (
    <div ref={containerRef} className='drag-drop-container'>
      {React.cloneElement(children, {
        className: `${children.props.className || ''} ${isDragOver ? 'drag-over' : ''} ${disabled ? 'disabled' : ''}`,
        style: {
          ...children.props.style,
          position: 'relative',
          zIndex: 1,
        },
      })}

      {/* Drop indicator */}
      {isDragOver && dropZone && (
        <div className='drop-indicator'>
          <div className='drop-content'>
            {isUploading ? <LoadingOutlined style={{ fontSize: '24px' }} /> : <PictureOutlined style={{ fontSize: '24px' }} />}
            <span>{isUploading ? 'Uploading...' : 'Drop image here'}</span>
          </div>
        </div>
      )}

      {/* Cursor indicator */}
      {isDragOver && dragPosition && (
        <div
          className='cursor-indicator'
          style={{
            left: dragPosition.x,
            top: dragPosition.y,
          }}
        />
      )}
    </div>
  )
}
