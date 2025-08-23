import express from 'express';
import { createServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import path from 'path';
import dotenv from 'dotenv';
import Database from 'better-sqlite3';
import { mkdirSync } from 'fs';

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

// Initialize SQLite database
const dbPath = path.join(process.cwd(), '.crystal', 'crystal.db');
mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);

// Initialize basic schema
db.exec(`
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    path TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
  
  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    project_id TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects (id)
  );
`);

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Serve static frontend files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../web-frontend/dist')));
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    version: '0.2.2-web'
  });
});

// Projects API
app.get('/api/projects', (req, res) => {
  const projects = db.prepare('SELECT * FROM projects ORDER BY created_at DESC').all();
  res.json({ success: true, data: projects });
});

app.post('/api/projects', (req, res) => {
  const { name, path: projectPath } = req.body;
  const id = 'project_' + Date.now();
  
  try {
    const stmt = db.prepare('INSERT INTO projects (id, name, path) VALUES (?, ?, ?)');
    stmt.run(id, name, projectPath);
    
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create project' });
  }
});

// Sessions API (basic implementation)
app.get('/api/sessions/with-projects', (req, res) => {
  const projects = db.prepare(`
    SELECT p.*, 
           json_group_array(
             CASE WHEN s.id IS NOT NULL 
             THEN json_object(
               'id', s.id,
               'name', s.name, 
               'status', s.status,
               'createdAt', s.created_at
             )
             END
           ) as sessions
    FROM projects p
    LEFT JOIN sessions s ON p.id = s.project_id 
    GROUP BY p.id, p.name, p.path, p.created_at
    ORDER BY p.created_at DESC
  `).all();

  // Parse JSON and filter out null sessions
  const projectsWithSessions = projects.map((p: any) => ({
    ...p,
    sessions: JSON.parse(p.sessions).filter((s: any) => s !== null),
    folders: [] // Empty for now
  }));

  res.json({ success: true, data: projectsWithSessions });
});

app.post('/api/sessions', (req, res) => {
  const { prompts, projectId } = req.body;
  
  if (!prompts || !Array.isArray(prompts) || !projectId) {
    return res.status(400).json({ 
      success: false, 
      error: 'Invalid request: prompts array and projectId required' 
    });
  }

  try {
    const sessions = prompts.map((prompt: string, index: number) => {
      const id = 'session_' + Date.now() + '_' + index;
      const name = prompt.length > 50 ? prompt.substring(0, 50) + '...' : prompt;
      
      const stmt = db.prepare('INSERT INTO sessions (id, name, project_id, status) VALUES (?, ?, ?, ?)');
      stmt.run(id, name, projectId, 'pending');
      
      return { id, name, status: 'pending', projectId, createdAt: new Date().toISOString() };
    });
    
    // Emit socket event for real-time updates
    sessions.forEach(session => {
      io.emit('session-created', session);
    });
    
    res.json({ success: true, data: sessions });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Failed to create sessions' });
  }
});

// Configuration API
app.get('/api/config', (req, res) => {
  res.json({ 
    success: true, 
    data: { 
      anthropicApiKey: process.env.ANTHROPIC_API_KEY ? '[CONFIGURED]' : undefined,
      verboseLogging: false
    } 
  });
});

// Socket.IO handlers
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  socket.on('subscribe-session', (sessionId: string) => {
    console.log(`📡 Client ${socket.id} subscribing to session ${sessionId}`);
    socket.join(`session-${sessionId}`);
  });

  socket.on('unsubscribe-session', (sessionId: string) => {
    console.log(`📡 Client ${socket.id} unsubscribing from session ${sessionId}`);  
    socket.leave(`session-${sessionId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Catch-all handler for frontend routing in production
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../web-frontend/dist/index.html'));
  });
}

// Start server
httpServer.listen(PORT, () => {
  console.log(`🌐 Crystal Web Server running on http://localhost:${PORT}`);
  if (process.env.NODE_ENV !== 'production') {
    console.log(`🎨 Frontend should be running on http://localhost:5173`);
    console.log(`🔗 Open http://localhost:5173 to use Crystal`);
  }
  console.log(`💾 Database: ${dbPath}`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('🛑 Shutting down Crystal Web Server...');
  httpServer.close(() => {
    db.close();
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('🛑 Shutting down Crystal Web Server...');
  httpServer.close(() => {
    db.close();
    process.exit(0);
  });
});