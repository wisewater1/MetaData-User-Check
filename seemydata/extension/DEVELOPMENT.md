# Development Guide

## Quick Start

1. **Install dependencies:**
```bash
npm install
```

2. **Build the extension:**
```bash
npm run build
```

3. **Load in Chrome:**
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension` folder

## Development Workflow

### Watch Mode
```bash
npm run dev
```
This will rebuild automatically when files change.

### Type Checking
```bash
npm run type-check
```

## File Structure

### Popup
- `popup/popup.html` - HTML structure
- `popup/popup.tsx` - React component
- `popup/popup.css` - Styles

### Content Script
- `content/content.ts` - Runs on all pages, collects metadata

### Background
- `background/service-worker.ts` - Background worker, badge updates, notifications

### Options
- `options/options.html` - Settings page HTML
- `options/options.tsx` - Settings React component
- `options/options.css` - Settings styles

### Styles
- `styles/theme.css` - Dark glassmorphism theme system

### Utils
- `utils/storage.ts` - Chrome storage utilities
- `utils/valueCalculator.ts` - Value calculation

## Testing

### Manual Testing Checklist

- [ ] Extension loads without errors
- [ ] Popup displays correctly
- [ ] Metadata collection works
- [ ] Badge updates correctly
- [ ] Options page works
- [ ] Data export works
- [ ] Clear data works
- [ ] Settings persist
- [ ] Notifications work

### Debugging

1. **Popup:** Right-click extension icon → Inspect popup
2. **Content Script:** Open DevTools on any page
3. **Background:** chrome://extensions → Service worker → Inspect
4. **Options:** Right-click options page → Inspect

## Building for Production

```bash
npm run build:prod
```

This creates optimized bundles in the `dist` folder.

## Chrome Web Store Submission

1. Build production version
2. Create ZIP of `dist` folder
3. Submit to Chrome Web Store Developer Dashboard
4. Fill out store listing
5. Upload screenshots
6. Submit for review

## Troubleshooting

### Extension won't load
- Check `manifest.json` for errors
- Verify all file paths are correct
- Check browser console for errors

### TypeScript errors
- Run `npm run type-check`
- Fix type errors
- Ensure all imports are correct

### React not rendering
- Check React is loaded
- Verify JSX is transformed
- Check browser console

### Styles not applying
- Verify CSS files are included
- Check class names match
- Verify theme.css is loaded

