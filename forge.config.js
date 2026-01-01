const path = require('path');
const fs = require('fs');

module.exports = {
  packagerConfig: {
    name: 'Web Dispatch Forge',
    executableName: 'web-dispatch-forge',
    // icon: './public/assets/images/logo/logo', // Uncomment when you have PNG/ICO files
    asar: true,
    ignore: [
      /^\/src$/,
      /^\/public$/,
      /^\/\.git/,
      /^\/\.vscode/,
      /^\/\.idea/,
      /^\/coverage/,
      /^\/setup/,
      /^\/container/,
      /^\/\.gitignore$/,
      /^\/\.eslintcache$/,
      /^\/\.prettierrc/,
      /^\/\.eslintrc/,
      /^\/tailwind\.config\.js$/,
      /^\/craco\.config\.js$/,
      /^\/config-overrides\.js$/,
      /^\/tsconfig\.json$/,
      /README\.md$/i,
      /^\/forge\.config\.js$/,
      /\.map$/,
      /^\/node_modules\/(?!(.bin|electron))/
    ]
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'WebDispatchForge',
        authors: 'Relativity',
        description: 'Web Dispatch Forge Electron Application',
        // Optimize Squirrel build speed
        noMsi: true,
        remoteReleases: undefined
        // setupIcon: './public/assets/images/logo/logo.ico', // Uncomment when you have an ICO file
        // iconUrl: 'https://example.com/icon.ico' // Replace with your actual icon URL
      }
    }
  ],
  plugins: []
};
