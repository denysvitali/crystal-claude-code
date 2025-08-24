// Load ReadableStream polyfill before any other imports
import './polyfills/readablestream';

import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

// Import services (ported from main process)
import { databaseService } from './services/database';
import { addDatabaseStubs } from './database/stubs';
import { setCrystalDirectory, getCrystalDirectory } from './utils/crystalDirectory';

// Import routes
import { setupRoutes } from './routes';
import { setupSocketHandlers } from './socket';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;
const FRONTEND_PORT = process.env.FRONTEND_PORT || 5173;

// Set up Crystal directory (use environment variable if available)
const crystalDir = process.env.CRYSTAL_DIR || path.join(process.cwd(), '.crystal');
setCrystalDirectory(crystalDir);
console.log(`Using Crystal directory: ${crystalDir}`);

// Initialize services
const logger = { log: console.log, error: console.error, warn: console.warn };
databaseService.initialize();

// Add database stubs for missing methods
addDatabaseStubs(databaseService);

// For now, use simplified services without complex Electron dependencies  
export const appServices = {
  db: databaseService,
  taskQueue: null, // Will implement basic task queue later
  configManager: {
    getConfig: () => ({ anthropicApiKey: process.env.ANTHROPIC_API_KEY }),
    updateConfig: (updates: any) => console.log('Config update:', updates),
    getActiveProject: () => null,
    setActiveProject: (project: any) => console.log('Active project:', project)
  },
  sessionManager: null, // Will implement later
  worktreeManager: null, // Will implement later
  gitDiffManager: null, // Will implement later
  claudeCodeManager: null, // Will implement later
  logger
};

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')));
}

// API routes
setupRoutes(app, appServices);

// Socket.IO handlers - disabled for now since sessionManager is null
// setupSocketHandlers(io, appServices);

// Catch-all handler for frontend routing in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
  });
}

// Start server
httpServer.listen(PORT, () => {
  console.log(`🌐 Crystal Web Server running on http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`🎨 Frontend should be running on http://localhost:${FRONTEND_PORT}`);
    console.log(`🔗 Open http://localhost:${FRONTEND_PORT} to use Crystal`);
  }
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Shutting down Crystal Web Server...');
  httpServer.close(() => {
    databaseService.close();
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('🛑 Shutting down Crystal Web Server...');
  httpServer.close(() => {
    databaseService.close();
    process.exit(0);
  });
});