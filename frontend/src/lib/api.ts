// API abstraction layer that works with both Electron IPC and HTTP
import { io, Socket } from 'socket.io-client';

// Check if we're running in Electron or browser
const isElectron = typeof window !== 'undefined' && window.electron?.invoke;

// Socket.IO connection for real-time updates (only in HTTP mode)
let socket: Socket | null = null;

if (!isElectron) {
  socket = io('http://localhost:3000', {
    transports: ['websocket', 'polling']
  });
  
  socket.on('connect', () => {
    console.log('Connected to backend server');
  });
  
  socket.on('disconnect', () => {
    console.log('Disconnected from backend server');
  });
}

// Universal API invoke function
export async function invoke(channel: string, ...args: any[]): Promise<any> {
  if (isElectron) {
    // Use Electron IPC
    return window.electron.invoke(channel, ...args);
  } else {
    // Use HTTP API
    const response = await fetch(`http://localhost:3000/ipc/${channel}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ args })
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'API request failed');
    }
    
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.error || 'API request failed');
    }
    
    return data.result;
  }
}

// Event listener wrapper
export function on(event: string, callback: Function): void {
  if (isElectron) {
    window.electron.on(event, callback);
  } else if (socket) {
    socket.on(event, callback as any);
  }
}

// Remove event listener
export function off(event: string, callback?: Function): void {
  if (isElectron) {
    window.electron.off(event, callback);
  } else if (socket) {
    if (callback) {
      socket.off(event, callback as any);
    } else {
      socket.off(event);
    }
  }
}

// Send event (one-way)
export function send(channel: string, ...args: any[]): void {
  if (isElectron) {
    window.electron.send(channel, ...args);
  } else if (socket) {
    socket.emit(channel, ...args);
  }
}

// Special API endpoints (for HTTP mode)
export async function getProjectsWithSessions(): Promise<any> {
  if (isElectron) {
    return invoke('projects:get-with-sessions');
  } else {
    const response = await fetch('http://localhost:3000/api/projects-with-sessions');
    if (!response.ok) {
      throw new Error('Failed to fetch projects');
    }
    return response.json();
  }
}

// Export API mode for debugging
export const apiMode = isElectron ? 'electron' : 'http';
console.log(`Crystal running in ${apiMode} mode`);