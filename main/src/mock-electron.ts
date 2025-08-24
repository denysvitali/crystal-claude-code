// Mock Electron module for running without Electron
import * as path from 'path';
import * as os from 'os';

export const app = {
  isPackaged: false,
  getPath: (name: string) => {
    if (name === 'userData') {
      return path.join(os.homedir(), '.crystal');
    }
    return os.homedir();
  },
  quit: () => process.exit(0),
  getVersion: () => '0.2.2',
  commandLine: {
    appendSwitch: () => {}
  },
  whenReady: () => Promise.resolve(),
  on: () => {}
};

export const ipcMain = {
  handle: () => {},
  on: () => {},
  removeHandler: () => {}
};

export const BrowserWindow = class {
  webContents = {
    send: () => {}
  };
  isDestroyed = () => false;
};

export const shell = {
  openExternal: () => {}
};

// Set global to make it available to modules that import 'electron' directly
const mockElectron = { app, ipcMain, BrowserWindow, shell };
(global as any).mockElectron = mockElectron;

// Override require to return our mock
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id: string) {
  if (id === 'electron') {
    return mockElectron;
  }
  return originalRequire.apply(this, arguments);
};