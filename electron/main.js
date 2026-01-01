const { app, BrowserWindow, Menu, session } = require('electron');
const path = require('path');
const isDev = require('electron-is-dev');

let mainWindow;
const useDevServer = isDev || process.env.ELECTRON_START_URL;

function createWindow() {
  // Set up CSP to allow local file access
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    callback({
      responseHeaders: {
        ...details.responseHeaders,
        'Content-Security-Policy': ["default-src 'self' 'unsafe-inline' 'unsafe-eval' data: blob: https: http: file:"]
      }
    });
  });

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: false  // Disable web security for local file access
    }
  });

  // if (useDevServer) {
  //   mainWindow.loadURL(process.env.ELECTRON_START_URL || 'http://localhost:3000');
  //   //mainWindow.webContents.openDevTools({ mode: 'detach' });

  // } else {
  //   mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  // }
  mainWindow.loadFile(path.join(__dirname, '../build/index.html'));
  // Open DevTools to debug
  mainWindow.webContents.openDevTools();

  mainWindow.on('closed', () => (mainWindow = null));
}

app.whenReady().then(createWindow);
