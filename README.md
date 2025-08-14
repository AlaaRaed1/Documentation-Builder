# Documentation Builder

A modern, feature-rich documentation system built with React, TypeScript, and Ant Design. This application provides both viewing and authoring capabilities for documentation written in AsciiDoc and
Markdown formats.

## Features

### 📖 **Documentation Viewer**

- **Multi-format Support**: Render both AsciiDoc and Markdown content
- **Dynamic Navigation**: Sidebar navigation generated from structured navigation files
- **Table of Contents**: Automatic TOC generation from document headings
- **Next/Previous Navigation**: Seamless navigation between pages
- **Responsive Design**: Works on desktop and mobile devices

### ✏️ **Author Mode**

- **Live Preview**: Real-time preview while editing
- **Format Switching**: Toggle between AsciiDoc and Markdown
- **Section Organization**: Organize content into logical sections
- **Local Storage**: Persist changes locally during development

### 🏗️ **Architecture**

- **React 18** with TypeScript for type safety
- **Ant Design** for modern, accessible UI components
- **Vite** for fast development and building
- **AsciiDoctor.js** for AsciiDoc rendering
- **Marked** for Markdown rendering
- **DOMPurify** for content sanitization

## Quick Start

### Prerequisites

- Node.js 16+
- pnpm (recommended) or npm

### Installation & Development

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open http://localhost:5173 in your browser.

### Build for Production

```bash
# Build the application
pnpm build

# Preview the build
pnpm preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── Author.tsx      # Author mode with live preview
│   ├── ContentView.tsx # Document rendering
│   ├── Sidebar.tsx     # Navigation sidebar
│   ├── TOC.tsx         # Table of contents
│   └── NextPrev.tsx    # Navigation controls
├── lib/
│   ├── api.ts          # API service layer
│   ├── types.ts        # TypeScript type definitions
│   ├── nav.ts          # Navigation parsing
│   ├── renderers.ts    # Content rendering logic
│   └── utils.ts        # Utility functions
└── App.tsx             # Main application component
```

## Usage

### Navigation Structure

The sidebar navigation is generated from a structured format:

```
* Getting Started
** xref:introduction[Introduction]
** xref:installation[Installation]
* User Guide
** xref:basic-usage[Basic Usage]
** xref:advanced-features[Advanced Features]
```

### Content Formats

#### AsciiDoc

```asciidoc
= Page Title

== Section 1

Content with *bold* and _italic_ text.

[source,javascript]
----
console.log("Hello, World!");
----
```

#### Markdown

````markdown
# Page Title

## Section 1

Content with **bold** and _italic_ text.

```javascript
console.log('Hello, World!')
```
````

### Author Mode

1. Click the "Author" toggle in the top-right corner
2. Edit content in the left panel
3. See live preview in the right panel
4. Switch between AsciiDoc and Markdown formats
5. Organize content into sections

## API Integration

The application is designed to integrate with backend APIs. The API service layer in `src/lib/api.ts` provides methods for:

- Fetching documentation data
- Creating and updating pages
- Managing sections
- Navigation management

To connect to your backend:

1. Set the `VITE_API_BASE_URL` environment variable
2. Implement the API endpoints matching the service interface
3. Replace the mock data with real API calls

## Development

### Key Technologies

- **Frontend**: React 18, TypeScript, Ant Design
- **Build Tool**: Vite
- **Content Rendering**: AsciiDoctor.js, Marked
- **Security**: DOMPurify for XSS protection
- **State Management**: React hooks with localStorage persistence

### Local Storage

During development, the application uses localStorage to persist:

- Page content and metadata
- Navigation structure
- User preferences

This allows for rapid prototyping without a backend.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.
