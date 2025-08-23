# Crystal Web Server

Crystal has been successfully converted from an Electron desktop application to a web server application! 🎉

## Architecture

The web version maintains the same UI and features as the desktop version:

- **Backend**: Express.js server with TypeScript (replaces Electron main process)
- **Frontend**: Same React app with WebSocket/HTTP communication (replaces IPC)
- **Database**: SQLite (unchanged - perfect for single-user mode)
- **Real-time**: Socket.IO for session output streaming
- **Process Management**: Same Claude Code integration via node-pty

## Quick Start

Run the included start script:

```bash
./start-web.sh
```

This will:
1. Install dependencies for both backend and frontend
2. Build the backend TypeScript code
3. Start the backend server on http://localhost:3001
4. Start the frontend dev server on http://localhost:5173
5. Open http://localhost:5173 to use Crystal

## Manual Setup

### Backend Server

```bash
cd web-server
npm install
npm run build
npm run start
```

### Frontend (Development)

```bash
cd web-frontend
npm install  
npm run dev
```

### Frontend (Production)

```bash
cd web-frontend
npm run build
# Backend serves static files in production mode
```

## Key Features Maintained

✅ **Multi-session management** - Run multiple Claude Code instances  
✅ **Git worktree integration** - Isolated development environments  
✅ **Real-time terminal output** - WebSocket streaming  
✅ **Session persistence** - SQLite database storage  
✅ **Conversation continuation** - Full history preserved  
✅ **Project management** - Multiple projects support  
✅ **Git operations** - Rebase, squash, diff viewing  
✅ **All UI components** - Identical user experience  

## What Changed

### Communication Layer
- **Before**: Electron IPC (`ipcMain.handle` ↔ `ipcRenderer.invoke`)
- **After**: HTTP REST API + WebSocket (`fetch` + `socket.io-client`)

### Process Architecture  
- **Before**: Electron main process + renderer process
- **After**: Express server + browser client

### Development Workflow
- **Before**: `pnpm electron-dev` 
- **After**: `./start-web.sh` or run backend + frontend separately

## Environment Variables

Create `.env` files to customize:

**web-server/.env**:
```env
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

**web-frontend/.env**:
```env
VITE_API_URL=http://localhost:3001
VITE_WS_URL=http://localhost:3001
```

## Production Deployment

1. Build frontend: `cd web-frontend && npm run build`
2. Build backend: `cd web-server && npm run build`  
3. Start server: `cd web-server && NODE_ENV=production npm start`
4. Backend serves frontend at http://localhost:3001

## Compatibility

The web version provides a compatibility layer (`webElectronAPI.ts`) that makes existing frontend code work unchanged by providing the same `window.electronAPI` interface.

All existing React components, stores, and UI logic work without modification - only the communication layer changed from IPC to HTTP/WebSocket.

## Benefits of Web Version

- **Deploy anywhere** - Any server, cloud platform, or container
- **Remote access** - Use Crystal from any device with a browser  
- **Scaling ready** - Easy to add authentication, multi-tenancy later
- **Same experience** - Identical UI and functionality as desktop app
- **Modern stack** - Standard web technologies (Express + React + Socket.IO)