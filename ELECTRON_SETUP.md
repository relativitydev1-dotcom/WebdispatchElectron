# Electron Setup Guide

## Overview

Your React application has been configured to run on both web browsers and as a desktop application using Electron. The same codebase is used for both environments.

## Project Structure

```
├── electron/
│   ├── main.js          # Electron main process
│   └── preload.js       # Preload script for secure IPC
├── src/
│   └── @fuse/utils/
│       └── ElectronUtils.js  # Utility for detecting Electron environment
├── forge.config.js      # Electron Forge configuration
└── package.json         # Updated with Electron scripts
```

## Available Scripts

### Development

1. **Start React Dev Server** (for web development):
   ```bash
   npm start
   ```
   Runs the React app in development mode at http://localhost:3000

2. **Run Electron in Development**:
   ```bash
   npm run electron:dev
   ```
   Opens the Electron app pointing to the React dev server.

   **Note**: Make sure to run `npm start` first in a separate terminal, then run `npm run electron:dev`

3. **Run Electron with Production Build**:
   ```bash
   npm run electron
   ```
   Runs Electron with the production build (requires running `npm run build` first)

### Production & Packaging

1. **Build React App**:
   ```bash
   npm run build
   ```
   Creates an optimized production build of the React app

2. **Package Electron App**:
   ```bash
   npm run electron:build
   ```
   Builds the React app and packages it as an Electron application

3. **Create Installer**:
   ```bash
   npm run electron:make
   ```
   Builds the React app and creates platform-specific installers (Windows: .exe, macOS: .dmg, Linux: .deb/.rpm)

4. **Publish**:
   ```bash
   npm run electron:publish
   ```
   Builds and publishes the application (requires publisher configuration in forge.config.js)

## Using ElectronUtils in Your React Code

The `ElectronUtils` class helps you detect the runtime environment and interact with Electron features:

```javascript
import ElectronUtils from '@fuse/utils/ElectronUtils';

// Check if running in Electron
if (ElectronUtils.isElectron()) {
  console.log('Running in Electron desktop app');
} else {
  console.log('Running in web browser');
}

// Get platform information
const platform = ElectronUtils.getPlatform(); // 'win32', 'darwin', 'linux', or 'web'

// Platform-specific checks
if (ElectronUtils.isWindows()) {
  // Windows-specific code
}

if (ElectronUtils.isMacOS()) {
  // macOS-specific code
}

if (ElectronUtils.isWeb()) {
  // Web browser-specific code
}

// Get Electron version info
const versions = ElectronUtils.getVersions();
console.log(versions); // { node: '...', chrome: '...', electron: '...' }

// Send/receive messages to/from Electron main process
ElectronUtils.send('toMain', { data: 'hello' });
ElectronUtils.receive('fromMain', (data) => {
  console.log('Received from main:', data);
});
```

## Icon Configuration

Currently, the project only has SVG logo files. For a complete Electron setup, you should create platform-specific icon files:

### Required Icon Files

1. **Windows (.ico)**: 256x256 pixels
   - Location: `public/assets/images/logo/logo.ico`
   - Used for: Windows executable and installer

2. **macOS (.icns)**: Multiple sizes (512x512, 256x256, 128x128, 64x64, 32x32, 16x16)
   - Location: `public/assets/images/logo/logo.icns`
   - Used for: macOS application

3. **Linux (.png)**: 512x512 pixels
   - Location: `public/assets/images/logo/logo.png`
   - Used for: Linux application

### Creating Icons

You can convert your SVG logo to these formats using online tools:

- **Online Converters**:
  - https://cloudconvert.com/ - Convert SVG to PNG/ICO
  - https://icoconvert.com/ - Create ICO files
  - https://iconverticons.com/online/ - Create ICNS files for macOS

- **Command-line Tools**:
  ```bash
  # Install ImageMagick
  # For PNG to ICO conversion:
  convert logo.png -define icon:auto-resize=256,128,64,48,32,16 logo.ico

  # For ICNS (macOS):
  # Use png2icns or iconutil
  ```

### Enabling Icons in forge.config.js

Once you have created the icon files, update `forge.config.js`:

```javascript
packagerConfig: {
  icon: './public/assets/images/logo/logo', // Uncomment this line
  // ...
},
makers: [
  {
    name: '@electron-forge/maker-squirrel',
    config: {
      // Uncomment these lines:
      setupIcon: './public/assets/images/logo/logo.ico',
      iconUrl: 'https://your-domain.com/icon.ico'
    }
  }
]
```

## Environment Detection

The application automatically detects whether it's running in:
- **Development**: Uses `http://localhost:3000`
- **Production (Electron)**: Loads from `build/index.html`
- **Web Browser**: Regular web deployment

This is handled by `electron/main.js` using the `electron-is-dev` package.

## Security Features

The Electron setup includes security best practices:

- ✅ `contextIsolation: true` - Isolates preload scripts
- ✅ `nodeIntegration: false` - Prevents Node.js access from renderer
- ✅ `enableRemoteModule: false` - Disables remote module
- ✅ `webSecurity: true` - Enables web security
- ✅ Preload script with whitelisted IPC channels

## Deployment Workflow

### For Web Deployment
```bash
npm run build
# Deploy the 'build' folder to your web server
```

### For Desktop Distribution
```bash
npm run electron:make
# Installers will be in 'out/make' directory
```

## Troubleshooting

### Issue: Electron window is blank
- Make sure you've run `npm run build` before running `npm run electron`
- In development, ensure the React dev server is running first

### Issue: Assets not loading
- Check that `homepage: "./"` is set in package.json
- Verify all asset paths use relative URLs

### Issue: Icons not showing
- Ensure icon files are in the correct format and location
- Uncomment icon paths in forge.config.js after creating icons

### Issue: Development mode not working
- Run `npm start` first to start the React dev server
- Then run `npm run electron:dev` in a separate terminal

## Next Steps

1. ✅ Electron and Forge dependencies installed
2. ✅ Configuration files created
3. ✅ Utility for environment detection created
4. ⏳ Create icon files (PNG, ICO, ICNS)
5. ⏳ Test Electron app in development mode
6. ⏳ Build and test production Electron app
7. ⏳ Configure additional Electron features (if needed)

## Additional Resources

- [Electron Documentation](https://www.electronjs.org/docs)
- [Electron Forge Documentation](https://www.electronforge.io/)
- [Electron Security Best Practices](https://www.electronjs.org/docs/tutorial/security)
