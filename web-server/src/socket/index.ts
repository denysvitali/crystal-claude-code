import { Server as SocketIOServer, Socket } from 'socket.io';
import { AppServices } from '../routes';

export function setupSocketHandlers(io: SocketIOServer, services: AppServices) {
  const { sessionManager, logger } = services;

  io.on('connection', (socket: Socket) => {
    console.log('🔌 Client connected:', socket.id);

    // Handle session output subscription
    socket.on('subscribe-session', (sessionId: string) => {
      console.log(`📡 Client ${socket.id} subscribing to session ${sessionId}`);
      socket.join(`session-${sessionId}`);
    });

    // Handle session output unsubscription
    socket.on('unsubscribe-session', (sessionId: string) => {
      console.log(`📡 Client ${socket.id} unsubscribing from session ${sessionId}`);
      socket.leave(`session-${sessionId}`);
    });

    socket.on('disconnect', () => {
      console.log('🔌 Client disconnected:', socket.id);
    });
  });

  // Set up event listeners for session updates
  setupSessionEventListeners(io, services);
}

function setupSessionEventListeners(io: SocketIOServer, services: AppServices) {
  const { sessionManager } = services;

  // Listen for session status updates
  sessionManager.on('session-status-update', (data: any) => {
    console.log('📤 Broadcasting session status update:', data);
    io.to(`session-${data.sessionId}`).emit('session-status-update', data);
    
    // Also broadcast to general session updates room for session lists
    io.emit('session-updated', {
      sessionId: data.sessionId,
      status: data.status,
      timestamp: new Date().toISOString()
    });
  });

  // Listen for session output updates
  sessionManager.on('session-output', (data: any) => {
    console.log('📤 Broadcasting session output to session-' + data.sessionId);
    io.to(`session-${data.sessionId}`).emit('session-output', data);
  });

  // Listen for session created events
  sessionManager.on('session-created', (session: any) => {
    console.log('📤 Broadcasting session created:', session.id);
    io.emit('session-created', session);
  });

  // Listen for session deleted events
  sessionManager.on('session-deleted', (data: any) => {
    console.log('📤 Broadcasting session deleted:', data.sessionId);
    io.emit('session-deleted', data);
  });
}