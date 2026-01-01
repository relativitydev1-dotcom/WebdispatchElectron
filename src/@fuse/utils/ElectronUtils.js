/**
 * Utility functions for Electron environment detection and interaction
 */

class ElectronUtils {
  /**
   * Check if the app is running in Electron
   * @returns {boolean} - True if running in Electron, false if running in web browser
   */
  static isElectron() {
    // Check if running in Electron via user agent
    const userAgent = navigator.userAgent.toLowerCase();
    if (userAgent.indexOf(' electron/') > -1) {
      return true;
    }

    // Check if the window.electron API is exposed by preload script
    if (typeof window !== 'undefined' && window.electron && window.electron.isElectron) {
      return true;
    }

    // Check for window.env from preload script
    if (typeof window !== 'undefined' && window.env && window.env.isElectron) {
      return true;
    }

    // Additional check for process object (though this won't work with contextIsolation)
    if (typeof process !== 'undefined' && process.versions && process.versions.electron) {
      return true;
    }

    return false;
  }

  /**
   * Get the current platform
   * @returns {string} - Platform name (e.g., 'win32', 'darwin', 'linux', 'web')
   */
  static getPlatform() {
    if (this.isElectron()) {
      // Try to get platform from exposed electron API
      if (typeof window !== 'undefined' && window.electron && window.electron.platform) {
        return window.electron.platform;
      }
      if (typeof window !== 'undefined' && window.env && window.env.platform) {
        return window.env.platform;
      }
      if (typeof process !== 'undefined' && process.platform) {
        return process.platform;
      }
    }
    return 'web';
  }

  /**
   * Check if running on Windows
   * @returns {boolean}
   */
  static isWindows() {
    return this.getPlatform() === 'win32';
  }

  /**
   * Check if running on macOS
   * @returns {boolean}
   */
  static isMacOS() {
    return this.getPlatform() === 'darwin';
  }

  /**
   * Check if running on Linux
   * @returns {boolean}
   */
  static isLinux() {
    return this.getPlatform() === 'linux';
  }

  /**
   * Check if running in web browser
   * @returns {boolean}
   */
  static isWeb() {
    return !this.isElectron();
  }

  /**
   * Get Electron version info (if available)
   * @returns {object|null} - Version info or null if not in Electron
   */
  static getVersions() {
    if (this.isElectron()) {
      if (typeof window !== 'undefined' && window.env && window.env.versions) {
        return window.env.versions;
      }
      if (typeof process !== 'undefined' && process.versions) {
        return {
          node: process.versions.node,
          chrome: process.versions.chrome,
          electron: process.versions.electron
        };
      }
    }
    return null;
  }

  /**
   * Send message to Electron main process (if available)
   * @param {string} channel - Channel name
   * @param {any} data - Data to send
   */
  static send(channel, data) {
    if (this.isElectron() && window.electron && typeof window.electron.send === 'function') {
      window.electron.send(channel, data);
    } else {
      console.warn('ElectronUtils.send: Not running in Electron or send method not available');
    }
  }

  /**
   * Receive message from Electron main process (if available)
   * @param {string} channel - Channel name
   * @param {function} callback - Callback function
   */
  static receive(channel, callback) {
    if (this.isElectron() && window.electron && typeof window.electron.receive === 'function') {
      window.electron.receive(channel, callback);
    } else {
      console.warn('ElectronUtils.receive: Not running in Electron or receive method not available');
    }
  }

  /**
   * Get environment type as a string
   * @returns {string} - 'electron' or 'web'
   */
  static getEnvironment() {
    return this.isElectron() ? 'electron' : 'web';
  }
}

export default ElectronUtils;
