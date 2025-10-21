import type { DocumentationData, Page, Section, CreatePageRequest, UpdatePageRequest, CreateSectionRequest, UpdateSectionRequest, ApiResponse, NavigationNode } from './types'

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api'
const API_VERSION = 'v1'

class ApiService {
  private baseUrl: string

  constructor() {
    this.baseUrl = `${API_BASE_URL}/${API_VERSION}`
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<ApiResponse<T>> {
    const url = `${this.baseUrl}${endpoint}`

    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    }

    try {
      const response = await fetch(url, defaultOptions)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`)
      }

      return data
    } catch (error) {
      console.error('API request failed:', error)
      throw error
    }
  }

  // Documentation Data
  async getDocumentationData(): Promise<DocumentationData> {
    const response = await this.request<DocumentationData>('/documentation')
    return response.data
  }

  // Sections
  async getSections(): Promise<Section[]> {
    const response = await this.request<Section[]>('/sections')
    return response.data
  }

  async createSection(section: CreateSectionRequest): Promise<Section> {
    const response = await this.request<Section>('/sections', {
      method: 'POST',
      body: JSON.stringify(section),
    })
    return response.data
  }

  async updateSection(section: UpdateSectionRequest): Promise<Section> {
    const response = await this.request<Section>(`/sections/${section.id}`, {
      method: 'PUT',
      body: JSON.stringify(section),
    })
    return response.data
  }

  async deleteSection(sectionId: string): Promise<void> {
    await this.request(`/sections/${sectionId}`, {
      method: 'DELETE',
    })
  }

  // Pages
  async getPages(): Promise<Page[]> {
    const response = await this.request<Page[]>('/pages')
    return response.data
  }

  async getPage(pageId: string): Promise<Page> {
    const response = await this.request<Page>(`/pages/${pageId}`)
    return response.data
  }

  async createPage(page: CreatePageRequest): Promise<Page> {
    const response = await this.request<Page>('/pages', {
      method: 'POST',
      body: JSON.stringify(page),
    })
    return response.data
  }

  async updatePage(page: UpdatePageRequest): Promise<Page> {
    const response = await this.request<Page>(`/pages/${page.id}`, {
      method: 'PUT',
      body: JSON.stringify(page),
    })
    return response.data
  }

  async deletePage(pageId: string): Promise<void> {
    await this.request(`/pages/${pageId}`, {
      method: 'DELETE',
    })
  }

  // Navigation
  async getNavigation(): Promise<NavigationNode[]> {
    const response = await this.request<NavigationNode[]>('/navigation')
    return response.data
  }

  async updateNavigation(navigation: NavigationNode[]): Promise<NavigationNode[]> {
    const response = await this.request<NavigationNode[]>('/navigation', {
      method: 'PUT',
      body: JSON.stringify(navigation),
    })
    return response.data
  }

  // Image Upload
  async uploadImage(file: File): Promise<{ url: string; filename: string }> {
    const formData = new FormData()
    formData.append('image', file)

    const url = `${this.baseUrl}/upload/image`

    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData,
        // Don't set Content-Type header for FormData, let the browser set it with boundary
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}`)
      }

      return data.data || data
    } catch (error) {
      console.error('Image upload failed:', error)

      // For development/testing, create a mock URL if the server is not available
      if (error instanceof TypeError && error.message.includes('fetch')) {
        console.warn('Backend server not available, using mock image URL for testing')
        return new Promise((resolve) => {
          const reader = new FileReader()
          reader.onload = () => {
            resolve({
              url: reader.result as string,
              filename: file.name,
            })
          }
          reader.readAsDataURL(file)
        })
      }

      throw error
    }
  }
}

// Export singleton instance
export const apiService = new ApiService()

// Mock data for development (remove when API is ready)
export const mockDocumentationData: DocumentationData = {
  sections: [
    {
      id: 'getting-started',
      title: 'Getting Started',
      slug: 'getting-started',
      description: 'Learn the basics and get up and running',
      order: 1,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'api-reference',
      title: 'API Reference',
      slug: 'api-reference',
      description: 'Complete API documentation and examples',
      order: 2,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
    {
      id: 'guides',
      title: 'Guides',
      slug: 'guides',
      description: 'Step-by-step tutorials and guides',
      order: 3,
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    },
  ],
  pages: [],
  navigation: [],
}
