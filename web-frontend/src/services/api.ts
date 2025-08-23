import { io, Socket } from 'socket.io-client';

// API configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';
const WS_URL = import.meta.env.VITE_WS_URL || 'http://localhost:3001';

class ApiService {
  private socket: Socket | null = null;

  constructor() {
    this.initializeSocket();
  }

  private initializeSocket() {
    this.socket = io(WS_URL, {
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('🔌 Connected to Crystal Web Server');
    });

    this.socket.on('disconnect', () => {
      console.log('🔌 Disconnected from Crystal Web Server');
    });
  }

  // HTTP API methods
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(errorData.error || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Session management
  async getAllSessions() {
    return this.request('/api/sessions');
  }

  async getSession(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}`);
  }

  async getSessionsWithProjects() {
    return this.request('/api/sessions/with-projects');
  }

  async getArchivedSessionsWithProjects() {
    return this.request('/api/sessions/archived/with-projects');
  }

  async createSession(request: any) {
    return this.request('/api/sessions', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  async deleteSession(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}`, {
      method: 'DELETE',
    });
  }

  async sendSessionInput(sessionId: string, input: string, images?: any[]) {
    return this.request(`/api/sessions/${sessionId}/input`, {
      method: 'POST',
      body: JSON.stringify({ input, images }),
    });
  }

  async continueConversation(sessionId: string, input: string, images?: any[]) {
    return this.request(`/api/sessions/${sessionId}/continue`, {
      method: 'POST',
      body: JSON.stringify({ input, images }),
    });
  }

  async getSessionOutput(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/output`);
  }

  async getConversationMessages(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/conversation`);
  }

  async stopSession(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/stop`, {
      method: 'POST',
    });
  }

  // Project management
  async getAllProjects() {
    return this.request('/api/projects');
  }

  async getProject(projectId: string) {
    return this.request(`/api/projects/${projectId}`);
  }

  async createProject(project: any) {
    return this.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify(project),
    });
  }

  async updateProject(projectId: string, updates: any) {
    return this.request(`/api/projects/${projectId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  }

  async deleteProject(projectId: string) {
    return this.request(`/api/projects/${projectId}`, {
      method: 'DELETE',
    });
  }

  async activateProject(projectId: string) {
    return this.request(`/api/projects/${projectId}/activate`, {
      method: 'POST',
    });
  }

  // Configuration
  async getConfig() {
    return this.request('/api/config');
  }

  async updateConfig(config: any) {
    return this.request('/api/config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async getActiveProject() {
    return this.request('/api/config/active-project');
  }

  // Git operations
  async getGitStatus(sessionId: string) {
    return this.request(`/api/git/status/${sessionId}`);
  }

  async getGitDiff(sessionId: string) {
    return this.request(`/api/git/diff/${sessionId}`);
  }

  async rebaseWorktree(sessionId: string) {
    return this.request(`/api/git/rebase/${sessionId}`, {
      method: 'POST',
    });
  }

  async squashAndRebase(sessionId: string, commitMessage: string) {
    return this.request(`/api/git/squash-rebase/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify({ commitMessage }),
    });
  }

  // WebSocket methods
  subscribeToSession(sessionId: string) {
    if (this.socket) {
      this.socket.emit('subscribe-session', sessionId);
    }
  }

  unsubscribeFromSession(sessionId: string) {
    if (this.socket) {
      this.socket.emit('unsubscribe-session', sessionId);
    }
  }

  onSessionStatusUpdate(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session-status-update', callback);
    }
  }

  onSessionOutput(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session-output', callback);
    }
  }

  onSessionCreated(callback: (session: any) => void) {
    if (this.socket) {
      this.socket.on('session-created', callback);
    }
  }

  onSessionDeleted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session-deleted', callback);
    }
  }

  onSessionUpdated(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('session-updated', callback);
    }
  }

  // Clean up socket listeners
  off(event: string, callback?: any) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

// Create singleton instance
export const apiService = new ApiService();

// Export for direct usage
export default apiService;