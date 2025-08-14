// Core data types for the documentation system
export interface Page {
  id: string
  title: string
  slug: string
  format: 'adoc' | 'md'
  content: string
  sectionId: string
  createdAt: string
  updatedAt: string
  author?: string
  tags?: string[]
}

export interface Section {
  id: string
  title: string
  slug: string
  description?: string
  order: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface NavigationNode {
  id: string
  title: string
  slug?: string
  type: 'section' | 'page'
  sectionId?: string
  pageId?: string
  children?: NavigationNode[]
  order: number
}

export interface DocumentationData {
  sections: Section[]
  pages: Page[]
  navigation: NavigationNode[]
}

// API response types
export interface ApiResponse<T> {
  success: boolean
  data: T
  message?: string
  error?: string
}

export interface CreatePageRequest {
  title: string
  slug?: string
  format: 'adoc' | 'md'
  content: string
  sectionId: string
  tags?: string[]
}

export interface UpdatePageRequest extends Partial<CreatePageRequest> {
  id: string
}

export interface CreateSectionRequest {
  title: string
  slug?: string
  description?: string
  order?: number
}

export interface UpdateSectionRequest extends Partial<CreateSectionRequest> {
  id: string
}

// Local storage types (for backward compatibility)
export interface LocalPage {
  title: string
  format: 'adoc' | 'md'
  content: string
}

export interface LocalNavNode {
  title: string
  slug?: string
  children?: LocalNavNode[]
}
