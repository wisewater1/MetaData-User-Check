# Build Instructions - Final Steps

## 🚀 Quick Build Guide

### Step 1: Install Dependencies
```bash
cd extension
npm install
```

This installs:
- React 18.2.0
- TypeScript 5.1.6
- Webpack 5.88.2
- All loaders and plugins

### Step 2: Create Icons (Optional)
Create or add placeholder PNG files:
- `assets/icons/icon16.png` (16x16px)
- `assets/icons/icon48.png` (48x48px)
- `assets/icons/icon128.png` (128x128px)

See `assets/icons/ICON_GUIDE.md` for details.

### Step 3: Build Extension

**Development Build:**
```bash
npm run build
```

**Production Build:**
```bash
npm run build:prod
```

This creates a `dist` folder with the compiled extension.

### Step 4: Load in Chrome

1. Open Chrome
2. Go to `chrome://extensions/`
3. Enable **Developer mode** (toggle top right)
4. Click **Load unpacked**
5. Select the `extension/dist` folder

### Step 5: Test

- Click extension icon
- Browse some websites
- Check popup displays correctly
- Verify data collection works
- Test settings page
- Test export functionality

---

## 📦 Build Output Structure

After building, `dist/` will contain:

```
dist/
├── manifest.json
├── popup/
│   ├── popup.html
│   └── popup.js
├── options/
│   ├── options.html
│   └── options.js
├── content/
│   └── content.js
├── background/
│   └── service-worker.js
├── styles/
│   └── theme.css
└── assets/
    └── icons/ (if created)
```

---

## ✅ Verification

### Type Check
```bash
npm run type-check
```

### Build Verification
After building, verify:
- [ ] `dist/manifest.json` exists
- [ ] All JS files in `dist/`
- [ ] HTML files in `dist/`
- [ ] Styles copied
- [ ] No build errors

---

## 🐛 Troubleshooting

### Build fails?
- Check Node.js version (18+)
- Delete `node_modules` and reinstall
- Check `package.json` dependencies

### Extension won't load?
- Check `manifest.json` is valid
- Verify all file paths exist
- Check browser console for errors

### Type errors?
- Run `npm run type-check`
- Fix any TypeScript errors
- Ensure all imports resolve

---

## 🎯 Production Checklist

Before submitting to Chrome Web Store:

- [ ] Icons created (16, 48, 128)
- [ ] Production build successful
- [ ] All features tested
- [ ] No console errors
- [ ] Manifest.json valid
- [ ] Privacy policy (if needed)
- [ ] Store listing prepared

---

**Ready to build!** 🚀

