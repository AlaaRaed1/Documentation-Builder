# Drag & Drop Image Upload Feature

This feature allows users to drag and drop image files directly into the content editor, with visual feedback showing where the image will be inserted.

## Features

- **Drag & Drop Interface**: Users can drag image files from their file system directly into the content editor
- **Visual Feedback**:
  - Blue border and shadow when dragging over the editor
  - Drop zone indicator with icon and text
  - Cursor indicator showing exact insertion point
- **Automatic Upload**: Images are automatically uploaded to the backend when dropped
- **Smart Insertion**: Images are inserted at the exact cursor position where they were dropped
- **Format Support**: Automatically generates correct markup for both AsciiDoc and Markdown formats
- **Error Handling**: Shows appropriate error messages for invalid files or upload failures

## How It Works

### 1. Drag & Drop Detection

The `DragDropImageUpload` component wraps the textarea and listens for drag events:

- `dragover`: Shows visual feedback and calculates drop position
- `dragleave`: Hides feedback when leaving the drop zone
- `drop`: Handles the file upload and insertion

### 2. Position Calculation

When dragging over the editor, the component calculates the exact character position where the image should be inserted by:

- Converting mouse coordinates to line and character positions
- Taking into account text wrapping and line heights
- Ensuring the position is within valid bounds

### 3. File Upload

When an image is dropped:

- Validates that the file is an image (MIME type check)
- Uploads the file to the backend using FormData
- Shows loading state during upload
- Handles upload errors gracefully

### 4. Content Insertion

After successful upload:

- Inserts the appropriate markup at the calculated position
- For AsciiDoc: `image::URL[]`
- For Markdown: `![Image](URL)`
- Sets cursor position after the inserted image
- Maintains focus on the editor

## API Endpoint

The feature expects a backend endpoint at `/api/v1/upload/image` that:

- Accepts POST requests with FormData containing an 'image' field
- Returns a JSON response with the uploaded image URL
- Handles file validation and error cases

### Expected Response Format

```json
{
  "success": true,
  "data": {
    "url": "http://localhost:3000/uploads/image-1234567890.jpg",
    "filename": "image-1234567890.jpg",
    "originalName": "screenshot.png",
    "size": 1024000,
    "mimetype": "image/png"
  },
  "message": "Image uploaded successfully"
}
```

## Mock Server

A mock server is included for testing (`mock-server.js`):

- Runs on port 3000
- Handles image uploads to local `uploads/` directory
- Serves uploaded files statically
- Includes proper error handling and validation

### Running the Mock Server

```bash
# Install dependencies
npm install express multer cors

# Start the server
node mock-server.js
```

## Usage

### In the Author Component

The drag & drop functionality is automatically enabled in the content editor when in author mode. Users can:

1. Switch to "Author" mode using the toggle in the header
2. Drag an image file from their file system
3. Drop it anywhere in the content textarea
4. The image will be uploaded and inserted at the drop location

### Visual Indicators

- **Blue border**: Appears when dragging over the editor
- **Drop zone overlay**: Shows "Drop image here" with an icon
- **Cursor indicator**: Blue line showing exact insertion point
- **Loading state**: Shows "Uploading..." during file upload

## File Requirements

- **Supported formats**: All image types (JPEG, PNG, GIF, WebP, etc.)
- **File size limit**: 5MB (configurable in mock server)
- **Validation**: Only files with `image/*` MIME type are accepted

## Error Handling

The feature handles various error cases:

- **Non-image files**: Shows warning message
- **Multiple files**: Shows warning to drop only one image
- **Upload failures**: Shows error message with retry option
- **Network errors**: Graceful degradation with user feedback

## Styling

The drag & drop interface uses CSS classes for styling:

- `.drag-drop-container`: Main container
- `.drag-over`: Applied to textarea when dragging over
- `.drop-indicator`: Overlay showing drop zone
- `.cursor-indicator`: Visual cursor position indicator
- `.disabled`: Applied when upload is disabled

Animations are included for better user experience:

- Pulse animation for drop zone
- Blink animation for cursor indicator
- Smooth transitions for border changes

## Integration

The feature integrates seamlessly with the existing documentation builder:

- Works with both AsciiDoc and Markdown formats
- Maintains existing editor functionality
- Preserves undo/redo history
- Compatible with existing save/load functionality
