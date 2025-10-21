# Testing Drag & Drop Image Upload

## Quick Test (No Backend Required)

1. **Start the development server:**

   ```bash
   npm run dev
   ```

2. **Open the application in your browser**

3. **Switch to Author mode:**

   - Click the toggle in the header to switch from "Viewer" to "Author" mode

4. **Test drag & drop:**
   - Find an image file on your computer (JPG, PNG, GIF, etc.)
   - Drag the image file from your file explorer
   - Drop it anywhere in the content textarea
   - You should see:
     - Blue border around the textarea when dragging over
     - "Drop image here" overlay
     - Blue cursor indicator showing insertion point
     - Success message after drop
     - Image markup inserted at the drop location

## Testing with Backend Server

1. **Install mock server dependencies:**

   ```bash
   npm install express multer cors
   ```

2. **Start the mock server:**

   ```bash
   node mock-server.js
   ```

3. **Test with real uploads:**
   - The images will be uploaded to the `uploads/` directory
   - You can access them at `http://localhost:3000/uploads/filename`

## Expected Behavior

### Visual Feedback

- **Blue border**: Appears when dragging over the textarea
- **Drop zone overlay**: Shows "Drop image here" with an icon
- **Cursor indicator**: Blue line showing exact insertion point
- **Loading state**: Shows "Uploading..." during file upload

### File Validation

- **Valid files**: Image files (JPEG, PNG, GIF, WebP, etc.)
- **Invalid files**: Shows warning message
- **Multiple files**: Shows warning to drop only one image
- **File size**: 5MB limit (configurable)

### Content Insertion

- **AsciiDoc format**: Inserts `image::URL[]`
- **Markdown format**: Inserts `![Image](URL)`
- **Position**: Inserts at exact drop location
- **Cursor**: Maintains focus after insertion

## Troubleshooting

### Common Issues

1. **"Backend server not available" warning:**

   - This is normal if the mock server isn't running
   - The app will use data URLs for testing

2. **Drag & drop not working:**

   - Make sure you're in Author mode
   - Check browser console for errors
   - Ensure the file is an image type

3. **Upload fails:**
   - Check if mock server is running on port 3000
   - Verify the uploads directory exists
   - Check file size (should be under 5MB)

### Browser Compatibility

- Works in all modern browsers
- Requires JavaScript enabled
- File API support required

## Development Notes

- The drag & drop functionality works without a backend server
- Images are converted to data URLs when backend is unavailable
- All visual feedback is handled by CSS animations
- Error handling includes user-friendly messages

