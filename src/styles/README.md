# Styles Structure

This directory contains all the SCSS styles for the documentation builder application, organized in a modular and maintainable structure.

## Directory Structure

```
src/styles/
├── base/                 # Base styles and variables
│   ├── _variables.scss   # SCSS variables and design tokens
│   ├── _reset.scss       # Global reset and base styles
│   └── _typography.scss  # Typography styles for content
├── layout/               # Layout-specific styles
│   ├── _app.scss         # Main app layout
│   ├── _header.scss      # Header component styles
│   ├── _sidebar.scss     # Sidebar navigation styles
│   ├── _content.scss     # Main content area styles
│   └── _toc.scss         # Table of contents styles
├── components/           # Component-specific styles
│   ├── _nextprev.scss    # Next/Previous navigation
│   └── _author.scss      # Author mode component
├── utils/                # Utility styles
│   └── _responsive.scss  # Responsive breakpoints and media queries
└── main.scss            # Main entry point that imports all styles
```

## Design System

### Variables

All design tokens are defined in `base/_variables.scss`:

- **Colors**: Background, text, border, and accent colors
- **Typography**: Font families, sizes, weights, and line heights
- **Spacing**: Consistent spacing scale
- **Border Radius**: Standard border radius values
- **Transitions**: Animation timing functions
- **Z-index**: Layering system

### Naming Convention

- Use BEM methodology for component classes
- Use kebab-case for file names and class names
- Prefix component-specific styles with component name (e.g., `.author-*`, `.sidebar-*`)

### Responsive Design

- Mobile-first approach
- Breakpoints defined in `utils/_responsive.scss`
- Consistent responsive behavior across components

## Usage

### Adding New Styles

1. Create a new SCSS file in the appropriate directory
2. Import variables: `@import '../base/variables';`
3. Add the import to `main.scss`
4. Use existing variables and mixins for consistency

### Component Styles

When creating styles for a new component:

1. Create a new file in `components/` directory
2. Use the component name as prefix for classes
3. Import variables and follow the established patterns

### Layout Styles

Layout styles should be placed in the `layout/` directory and focus on:

- Grid systems
- Positioning
- Spacing between major sections
- Responsive behavior

## Best Practices

1. **Use Variables**: Always use variables from `_variables.scss` for colors, spacing, etc.
2. **Nesting**: Use SCSS nesting sparingly and keep it shallow (max 3 levels)
3. **Modularity**: Keep styles modular and focused on specific components
4. **Responsive**: Always consider mobile-first responsive design
5. **Performance**: Avoid deep nesting and overly specific selectors
6. **Maintainability**: Use clear, descriptive class names and comments

## Build Process

The SCSS files are compiled by Vite during development and build. The main entry point is `main.scss` which imports all other style files.
