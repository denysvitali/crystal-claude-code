// Standalone HTTP server that wraps IPC handlers
import './polyfills/readablestream';
import './mock-electron';  // Mock Electron before other imports

// Alias the logs module to the stub version
import Module from 'module';
const originalResolveFilename = (Module as any)._resolveFilename;
(Module as any)._resolveFilename = function(request: string, parent: any, isMain: boolean) {
  if (request.endsWith('/ipc/logs') || request.endsWith('\\ipc\\logs')) {
    return originalResolveFilename.call(this, './ipc/logs-stub', parent, isMain);
  }
  return originalResolveFilename.call(this, request, parent, isMain);
};

import express from 'express';
import cors from 'cors';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { EventEmitter } from 'events';
import * as path from 'path';
import * as os from 'os';

// Import all services
import { TaskQueue } from './services/taskQueue';
import { SessionManager } from './services/sessionManager';
import { ConfigManager } from './services/configManager';
import { WorktreeManager } from './services/worktreeManager';
import { WorktreeNameGenerator } from './services/worktreeNameGenerator';
import { GitDiffManager } from './services/gitDiffManager';
import { GitStatusManager } from './services/gitStatusManager';
import { ExecutionTracker } from './services/executionTracker';
import { DatabaseService } from './database/database';
import { RunCommandManager } from './services/runCommandManager';
import { VersionChecker } from './services/versionChecker';
import { StravuAuthManager } from './services/stravuAuthManager';
import { StravuNotebookService } from './services/stravuNotebookService';
import { Logger } from './utils/logger';
import { ClaudeCodeManager } from './services/claudeCodeManager';
import { setupConsoleWrapper } from './utils/consoleWrapper';
import { setCrystalDirectory } from './utils/crystalDirectory';
import type { AppServices } from './ipc/types';

// Import IPC handlers - we'll implement these directly without importing
// to avoid Electron dependencies

// Mock Electron's App object
const mockApp = {
  isPackaged: false,
  getPath: (name: string) => {
    if (name === 'userData') {
      return path.join(os.homedir(), '.crystal');
    }
    return os.homedir();
  },
  quit: () => process.exit(0),
  getVersion: () => '0.2.2'
} as any;

// Initialize services
setupConsoleWrapper();

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: 'http://localhost:3001',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({ origin: 'http://localhost:3001' }));
app.use(express.json());

// Initialize Crystal directory
const crystalDir = process.env.CRYSTAL_DIR || path.join(os.homedir(), '.crystal');
setCrystalDirectory(crystalDir);
console.log(`Using Crystal directory: ${crystalDir}`);

// Initialize services
const dbPath = path.join(crystalDir, 'sessions.db');
const databaseService = new DatabaseService(dbPath);
databaseService.initialize();

const configManager = new ConfigManager();
configManager.initialize();

const logger = new Logger(configManager);

const sessionManager = new SessionManager(databaseService);
sessionManager.initializeFromDatabase();

const worktreeManager = new WorktreeManager();

// Permission IPC path for Claude Code - in server mode, we'll use null
const permissionIpcPath = null;

const claudeCodeManager = new ClaudeCodeManager(sessionManager, logger, configManager, permissionIpcPath);

const gitDiffManager = new GitDiffManager();

const gitStatusManager = new GitStatusManager(sessionManager, worktreeManager, gitDiffManager, logger);

const executionTracker = new ExecutionTracker(sessionManager, gitDiffManager, logger);

const worktreeNameGenerator = new WorktreeNameGenerator(configManager);

const runCommandManager = new RunCommandManager(databaseService, logger);

const versionChecker = new VersionChecker(configManager, logger);

const stravuAuthManager = new StravuAuthManager(logger);

const stravuNotebookService = new StravuNotebookService(stravuAuthManager, logger);

const taskQueue = new TaskQueue({
  sessionManager,
  worktreeManager,
  claudeCodeManager,
  gitDiffManager,
  executionTracker,
  worktreeNameGenerator,
  getMainWindow: () => null
});

// Mock main window
let mockMainWindow: any = null;

// Create services object
const services: AppServices = {
  app: mockApp,
  configManager,
  databaseService,
  sessionManager,
  worktreeManager,
  claudeCodeManager,
  gitDiffManager,
  gitStatusManager,
  executionTracker,
  worktreeNameGenerator,
  runCommandManager,
  versionChecker,
  stravuAuthManager,
  stravuNotebookService,
  taskQueue,
  getMainWindow: () => mockMainWindow,
  logger
};

// Create a mock IPC main that translates to HTTP handlers
class MockIpcMain extends EventEmitter {
  private handlers = new Map<string, Function>();

  handle(channel: string, handler: Function) {
    this.handlers.set(channel, handler);
  }

  async invoke(channel: string, ...args: any[]) {
    const handler = this.handlers.get(channel);
    if (handler) {
      // The handler expects (event, ...args) so we pass a mock event
      const mockEvent = { sender: { send: () => {} } };
      return await handler(mockEvent, ...args);
    }
    throw new Error(`No handler for channel: ${channel}`);
  }

  removeHandler(channel: string) {
    this.handlers.delete(channel);
  }
}

const ipcMain = new MockIpcMain();

// Register basic handlers directly
ipcMain.handle('projects:get-with-sessions', async () => {
  const projects = databaseService.getAllProjects();
  const projectsWithSessions = projects.map(project => ({
    ...project,
    sessions: databaseService.getAllSessions(project.id)
  }));
  return projectsWithSessions;
});

ipcMain.handle('sessions:create', async (event: any, projectId: string, prompt: string, worktreeTemplate: string, sessionName?: string) => {
  return await sessionManager.createSession(projectId, prompt, worktreeTemplate, sessionName || '');
});

ipcMain.handle('sessions:get-all', async () => {
  return sessionManager.getAllSessions();
});

ipcMain.handle('sessions:get', async (event: any, sessionId: string) => {
  return sessionManager.getSession(sessionId);
});

ipcMain.handle('sessions:archive', async (event: any, sessionId: string) => {
  return await sessionManager.archiveSession(sessionId);
});

ipcMain.handle('sessions:continue', async (event: any, sessionId: string, prompt: string) => {
  return await sessionManager.continueConversation(sessionId, prompt);
});

ipcMain.handle('config:get', async () => {
  return configManager.getConfig();
});

ipcMain.handle('config:set', async (event: any, key: string, value: any) => {
  return configManager.getConfig();
});

// Forward session manager events to Socket.IO
sessionManager.on('session-output', (data) => {
  io.emit('session-output', data);
});

sessionManager.on('session-status', (data) => {
  io.emit('session-status', data);
});

sessionManager.on('session-created', (data) => {
  io.emit('session-created', data);
});

sessionManager.on('session-updated', (data) => {
  io.emit('session-updated', data);
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Create HTTP endpoints that wrap IPC handlers
app.post('/ipc/:channel', async (req, res) => {
  try {
    const { channel } = req.params;
    const args = req.body.args || [];
    
    console.log(`IPC call: ${channel}`, args);
    
    const result = await ipcMain.invoke(channel, ...args);
    res.json({ success: true, result });
  } catch (error: any) {
    console.error(`IPC error on ${req.params.channel}:`, error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Special endpoint for getting all projects with sessions (used by sidebar)
app.get('/api/projects-with-sessions', async (req, res) => {
  try {
    const result = await ipcMain.invoke('projects:get-with-sessions');
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Start server
const PORT = process.env.PORT || 3002;
server.listen(PORT, () => {
  console.log(`Crystal backend server running on http://localhost:${PORT}`);
  console.log(`Frontend (with proxy) should run on http://localhost:3001`);
  console.log('');
  console.log('To start the frontend separately, run:');
  console.log('  pnpm run --filter frontend dev');
});

// Handle process termination
process.on('SIGINT', async () => {
  console.log('Shutting down Crystal server...');
  sessionManager.getAllSessions().forEach(session => {
    sessionManager.stopSession(session.id);
  });
  await taskQueue.close();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Shutting down Crystal server...');
  sessionManager.getAllSessions().forEach(session => {
    sessionManager.stopSession(session.id);
  });
  await taskQueue.close();
  process.exit(0);
});