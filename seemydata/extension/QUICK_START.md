# Quick Start Guide

## 🚀 Get Started in 5 Minutes

### Step 1: Install Dependencies
```bash
cd extension
npm install
```

### Step 2: Create Icons (Temporary)
Until you create proper icons, create placeholder PNG files:
- `assets/icons/icon16.png` (16x16px)
- `assets/icons/icon48.png` (48x48px)  
- `assets/icons/icon128.png` (128x128px)

**Quick Solution**: Use any PNG files or download from:
- https://www.flaticon.com
- https://icons8.com

### Step 3: Build Extension
```bash
npm run build
```

This creates a `dist` folder with the compiled extension.

### Step 4: Load in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (toggle in top right)
3. Click **Load unpacked**
4. Select the `extension/dist` folder (NOT the extension folder itself)

### Step 5: Test
1. Click the extension icon in your toolbar
2. You should see the dark glass popup
3. Browse some websites
4. Click the icon again to see collected metadata

## 🎨 What You'll See

### Popup (400x600px)
- **Header**: Gradient purple header with "See My Data" title
- **Value Cards**: Monthly and yearly value estimates
- **Statistics**: Data points and category counts
- **Metadata Feed**: Recent activity with glass cards
- **Actions**: Settings, Refresh, Clear buttons

### Options Page
- Open from: Right-click extension icon → Options
- Or: `chrome://extensions/` → See My Data → Options
- Full settings page with dark glass theme

## 🔧 Development

### Watch Mode (Auto-rebuild)
```bash
npm run dev
```

### Production Build
```bash
npm run build:prod
```

### Type Checking
```bash
npm run type-check
```

## 📝 Next Steps

1. **Create proper icons** - See `assets/icons/ICON_GUIDE.md`
2. **Customize colors** - Edit `styles/theme.css`
3. **Add features** - Extend components in `popup/` and `options/`
4. **Test thoroughly** - Check all features work
5. **Package for store** - Create ZIP of `dist` folder

## 🐛 Troubleshooting

### Extension won't load?
- Check browser console: `chrome://extensions/` → Service worker → Inspect
- Verify `manifest.json` is valid
- Ensure all files are in `dist` folder

### Popup not showing?
- Check popup console: Right-click extension icon → Inspect popup
- Verify React is loading
- Check for JavaScript errors

### Data not collecting?
- Check content script: Open any page → DevTools → Console
- Verify storage permissions
- Check background worker is running

## ✅ Checklist

- [ ] Dependencies installed
- [ ] Icons created (or placeholders added)
- [ ] Extension built successfully
- [ ] Loaded in Chrome
- [ ] Popup displays correctly
- [ ] Data collection works
- [ ] Options page works
- [ ] Badge updates
- [ ] Export works

## 🎉 Success!

If everything works, you're ready to:
- Customize the design
- Add new features
- Test thoroughly
- Submit to Chrome Web Store

Happy coding! 🚀

