# Documentation Builder Architecture

## Overview

This specification defines the API endpoints for the documentation builder application. The system follows a RESTful API pattern with clear separation between metadata and content retrieval.

## Core Data Flow

### 1. Initial Application Load

```mermaid
sequenceDiagram
    Frontend->>Backend: GET /api/v1/documentation
    Backend->>Frontend: Sections + Page Metadata
    Frontend->>Frontend: Build Navigation Tree
    Frontend->>Backend: GET /api/v1/pages/{firstPageId}
    Backend->>Frontend: Full Page Content
    Frontend->>Frontend: Render Content + TOC
```

### 2. Page Navigation

```mermaid
sequenceDiagram
    Frontend->>Frontend: User clicks page in sidebar
    Frontend->>Backend: GET /api/v1/pages/{pageId}
    Backend->>Frontend: Full Page Content
    Frontend->>Frontend: Update URL, render content
```

### 3. Content Authoring

```mermaid
sequenceDiagram
    Frontend->>Frontend: User creates/edits page
    Frontend->>Backend: POST/PUT /api/v1/pages
    Backend->>Frontend: Updated Page Data
    Frontend->>Backend: GET /api/v1/documentation
    Frontend->>Frontend: Refresh navigation
```

---

## API Endpoints

### Viewer Mode Endpoints

#### 1. Get Documentation Metadata

**Endpoint**: `GET /api/v1/documentation`

**Purpose**: Retrieve all sections and page metadata for navigation building

**Response**:

```json
{
  "success": true,
  "data": [
    {
      "slug": "getting-started",
      "title": "GETTING STARTED",
      "pages": [
        {
          "slug": "01-introduction",
          "title": "Introduction"
        },
        {
          "slug": "02-authentication",
          "title": "Authentication"
        },
        {
          "slug": "03-creating-a-customer",
          "title": "Creating a customer"
        }
      ]
    },
    {
      "slug": "payments-api",
      "title": "PAYMENTS API",
      "pages": [
        {
          "slug": "01-getting-started-with-payments",
          "title": "Getting Started with Payments"
        }
      ]
    }
  ]
}
```

**Notes**:

- Returns metadata only (no content)
- Used for building navigation sidebar
- Pages are linked to sections via `sectionId`

#### 2. Get Page Content

**Endpoint**: `GET /api/v1/pages/{pageId}`

**Purpose**: Retrieve full page content including AsciiDoc/Markdown

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "introduction",
    "title": "Introduction",
    "content": "= Introduction\n\nWelcome to our documentation...",
    "sectionId": "getting-started",
    "format": "adoc",
    "order": 1,
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

**Notes**:

- Returns complete page data including content
- Used for rendering page content
- Supports both AsciiDoc (`adoc`) and Markdown (`md`) formats

### Author Mode Endpoints

#### 3. Create Page

**Endpoint**: `POST /api/v1/pages`

**Purpose**: Create a new documentation page

**Request Body**:

```json
{
  "title": "New Page",
  "content": "= New Page\n\nContent here...",
  "sectionId": "getting-started",
  "format": "adoc"
}
```

**Response**: Same as GET page response with new page data

#### 4. Update Page

**Endpoint**: `PUT /api/v1/pages/{pageId}`

**Purpose**: Update existing page content

**Request Body**:

```json
{
  "title": "Updated Title",
  "content": "= Updated Title\n\nUpdated content...",
  "sectionId": "getting-started",
  "format": "adoc"
}
```

**Response**: Same as GET page response with updated data

#### 5. Get All Sections

**Endpoint**: `GET /api/v1/sections`

**Purpose**: Retrieve all sections for author mode (used in section selector dropdown)

**Response**:

```json
{
  "success": true,
  "data": [
    {
      "id": "getting-started",
      "title": "Getting Started",
      "description": "Learn the basics",
      "order": 1
    },
    {
      "id": "api-reference",
      "title": "API Reference",
      "description": "Complete API docs",
      "order": 2
    }
  ]
}
```

**Notes**:

- Used by author mode to populate section dropdown when creating/editing pages
- Returns all available sections for selection
- Same data structure as sections array in documentation metadata
- Essential for the author interface to know which sections exist

#### 6. Get Single Section

**Endpoint**: `GET /api/v1/sections/{sectionId}`

**Purpose**: Retrieve a specific section for editing

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "getting-started",
    "title": "Getting Started",
    "description": "Learn the basics",
    "order": 1
  }
}
```

#### 7. Create Section

**Endpoint**: `POST /api/v1/sections`

**Purpose**: Create a new documentation section

**Request Body**:

```json
{
  "title": "New Section",
  "description": "Section description",
  "order": 3
}
```

**Response**:

```json
{
  "success": true,
  "data": {
    "id": "new-section-id",
    "title": "New Section",
    "description": "Section description",
    "order": 3
  }
}
```

#### 8. Update Section

**Endpoint**: `PUT /api/v1/sections/{sectionId}`

**Purpose**: Update existing section metadata

**Request Body**:

```json
{
  "title": "Updated Section",
  "description": "Updated description",
  "order": 2
}
```

**Response**: Same as create section response

#### 9. Delete Section

**Endpoint**: `DELETE /api/v1/sections/{sectionId}`

**Purpose**: Delete a section and all its associated pages

**Response**:

```json
{
  "success": true,
  "message": "Section deleted successfully"
}
```

**Notes**:

- Deletes the section and all pages within it
- Returns 404 if section doesn't exist
- Cascading delete of associated pages

---

## Data Types

### Section

```typescript
interface Section {
  id: string // Unique identifier
  title: string // Display title
  description?: string // Optional description
  order: number // Sort order in navigation
}
```

### PageMetadata

```typescript
interface PageMetadata {
  id: string // Unique identifier (used as URL slug)
  title: string // Display title
  sectionId: string // Links to section.id
  format: 'adoc' | 'md' // Content format
  order: number // Sort order within section
}
```

### Page (extends PageMetadata)

```typescript
interface Page extends PageMetadata {
  content: string // AsciiDoc or Markdown content
  createdAt: string // ISO date string
  updatedAt: string // ISO date string
}
```

### API Response Wrapper

```typescript
interface ApiResponse<T> {
  success: boolean // Request success status
  data: T // Response data
  message?: string // Success message
  error?: string // Error message
}
```

---

## Key Benefits

1. **Fast Initial Load** - Only metadata, no content
2. **Immediate Navigation** - Side menu ready instantly
3. **Smart Defaults** - Automatically loads first page
4. **Lazy Loading** - Content only when needed
5. **RESTful Design** - Standard GET by ID pattern
6. **Simplified Structure** - Fewer fields, cleaner data
7. **Complete Author Mode** - Full CRUD operations for sections and pages

This structure provides an optimal user experience with fast loading times and efficient data usage while maintaining the flexibility for content management.
