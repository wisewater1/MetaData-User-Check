# See My Data - Browser Extension

A fully-featured browser extension with dark glassmorphism UI that shows your real-time metadata and its value to companies.

## 🎨 Features

- **Dark Glassmorphism UI**: Beautiful, modern glass-effect design
- **Real-time Metadata Collection**: Automatically tracks device info, browsing behavior, network data
- **Value Calculator**: Shows estimated monthly/yearly value of your data
- **Data Export**: Export your metadata as JSON
- **Privacy-First**: All data stored locally in your browser
- **Settings Panel**: Customize collection preferences
- **Badge Counter**: See data point count at a glance

## 📦 Installation

### Development

1. Clone the repository
2. Install dependencies:
```bash
cd extension
npm install
```

3. Build the extension:
```bash
npm run build
```

4. Load in Chrome:
   - Open `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the `extension` folder

### Production Build

```bash
npm run build:prod
```

This creates a `dist` folder ready for Chrome Web Store submission.

## 🏗️ Project Structure

```
extension/
├── manifest.json              # Extension manifest (Manifest V3)
├── popup/
│   ├── popup.html            # Popup HTML
│   ├── popup.tsx             # Popup React component
│   └── popup.css             # Popup styles
├── content/
│   └── content.ts            # Content script for metadata collection
├── background/
│   └── service-worker.ts     # Background service worker
├── options/
│   ├── options.html          # Settings page HTML
│   ├── options.tsx            # Settings React component
│   └── options.css            # Settings styles
├── styles/
│   └── theme.css             # Dark glass theme system
├── utils/
│   ├── storage.ts            # Chrome storage utilities
│   └── valueCalculator.ts    # Value calculation logic
├── types/
│   └── metadata.ts           # TypeScript type definitions
└── assets/
    └── icons/                # Extension icons
```

## 🎨 Design System

### Dark Glassmorphism Theme

- **Background**: Deep dark (`#0a0a0f` to `#1a1a2e`)
- **Glass Surfaces**: `rgba(255, 255, 255, 0.05)` to `rgba(255, 255, 255, 0.15)`
- **Blur Effects**: `blur(10px)` to `blur(40px)`
- **Accent Colors**: Purple-blue gradient (`#667eea` to `#764ba2`)

See `styles/theme.css` for complete design system.

## 🔧 Development

### Prerequisites

- Node.js 18+
- TypeScript
- React 18+

### Build Commands

```bash
# Development build with watch
npm run dev

# Production build
npm run build

# Type checking
npm run type-check
```

### File Structure

- **Popup**: 400x600px interface shown when clicking extension icon
- **Content Script**: Runs on all pages, collects metadata
- **Background Worker**: Manages badge, notifications, storage
- **Options Page**: Full-page settings interface

## 📊 Data Collection

The extension collects:

- **Device Info**: Platform, user agent, screen resolution, timezone
- **Browsing Behavior**: Page views, referrers, session data
- **Network Info**: Connection type, bandwidth
- **Location** (optional): GPS coordinates (requires permission)

All data is stored locally using `chrome.storage.local`.

## 🔒 Privacy

- **No External Servers**: All processing happens locally
- **User Control**: You can clear data anytime
- **Optional Backend**: Connect to Crystal backend only if enabled
- **Transparent**: All collected data is visible to you

## 🚀 Usage

1. **Install** the extension
2. **Browse** the web - metadata is collected automatically
3. **Click** the extension icon to see your data
4. **View** real-time value and statistics
5. **Export** data if needed
6. **Configure** settings in options page

## 📱 Features

### Popup Interface
- Value summary (monthly/yearly)
- Quick statistics
- Recent metadata feed
- Action buttons

### Options Page
- Data statistics
- Collection settings
- Backend integration
- Data export
- Clear data

### Background Features
- Badge counter
- Notifications
- Periodic updates
- Context menu

## 🎯 Permissions

- `activeTab`: Access current tab information
- `storage`: Store metadata locally
- `tabs`: Access tab details
- `background`: Background processing
- `notifications`: Show alerts

## 🔌 Backend Integration

Optional integration with Crystal backend:

1. Set backend URL in settings
2. Enable backend features
3. Advanced analytics available

See main `README.md` for backend setup.

## 📦 Packaging

### For Chrome Web Store

1. Build production version:
```bash
npm run build:prod
```

2. Create ZIP file:
```bash
cd dist
zip -r ../see-my-data-extension.zip .
```

3. Submit to Chrome Web Store Developer Dashboard

## 🐛 Troubleshooting

### Extension not loading?
- Check browser console for errors
- Verify manifest.json is valid
- Ensure all files are included

### Data not collecting?
- Check content script is running
- Verify storage permissions
- Check browser console for errors

### UI not displaying?
- Verify React is loading
- Check CSS files are included
- Clear extension cache and reload

## 📄 License

MIT

## 🤝 Contributing

Contributions welcome! Please read the main project README for guidelines.

