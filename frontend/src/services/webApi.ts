import { io, Socket } from 'socket.io-client';

// API configuration
// Use relative path for API so Vite proxy can forward to backend
const API_BASE_URL = import.meta.env.VITE_API_URL || '';
const WS_URL = import.meta.env.VITE_WS_URL || window.location.origin;

export class WebApiService {
  private socket: Socket | null = null;
  private eventHandlers: Map<string, Set<Function>> = new Map();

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

    // Forward socket events to registered handlers
    this.socket.on('session:output', (data) => {
      this.emit('session:output', data);
    });

    this.socket.on('session:status', (data) => {
      this.emit('session:status', data);
    });

    this.socket.on('session:created', (data) => {
      this.emit('session:created', data);
    });

    this.socket.on('session:updated', (data) => {
      this.emit('session:updated', data);
    });

    this.socket.on('session:deleted', (data) => {
      this.emit('session:deleted', data);
    });

    this.socket.on('project:created', (data) => {
      this.emit('project:created', data);
    });

    this.socket.on('project:updated', (data) => {
      this.emit('project:updated', data);
    });

    this.socket.on('project:deleted', (data) => {
      this.emit('project:deleted', data);
    });
  }

  // Event emitter methods for compatibility with Electron IPC
  on(event: string, handler: Function) {
    if (!this.eventHandlers.has(event)) {
      this.eventHandlers.set(event, new Set());
    }
    this.eventHandlers.get(event)!.add(handler);
  }

  off(event: string, handler: Function) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.delete(handler);
    }
  }

  private emit(event: string, data: any) {
    const handlers = this.eventHandlers.get(event);
    if (handlers) {
      handlers.forEach(handler => handler(data));
    }
  }

  // HTTP API methods
  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    console.log(`[WebAPI] Request: ${options.method || 'GET'} ${url}`);
    
    try {
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Request failed' }));
        const errorMessage = errorData.error || `HTTP ${response.status}: ${response.statusText}`;
        console.error(`[WebAPI] Request failed: ${errorMessage}`, { url, status: response.status });
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log(`[WebAPI] Response:`, data);
      return data;
    } catch (error) {
      console.error(`[WebAPI] Request error:`, error);
      throw error;
    }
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

  async getSessionOutput(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/output`);
  }

  async getSessionConversation(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/conversation`);
  }

  async continueSession(sessionId: string, input: string, projectPath: string) {
    return this.request(`/api/sessions/${sessionId}/continue`, {
      method: 'POST',
      body: JSON.stringify({ input, projectPath }),
    });
  }

  async updateSessionViewState(sessionId: string, viewState: any) {
    return this.request(`/api/sessions/${sessionId}/view-state`, {
      method: 'PUT',
      body: JSON.stringify(viewState),
    });
  }

  async archiveSession(sessionId: string) {
    return this.request(`/api/sessions/${sessionId}/archive`, {
      method: 'POST',
    });
  }

  async setSessionFavorite(sessionId: string, isFavorite: boolean) {
    return this.request(`/api/sessions/${sessionId}/favorite`, {
      method: 'PUT',
      body: JSON.stringify({ isFavorite }),
    });
  }

  async getRunScriptOutput(sessionId: string, timestamp: number) {
    return this.request(`/api/sessions/${sessionId}/run-script-output/${timestamp}`);
  }

  async generateSessionName(sessionId: string, prompt: string, model?: string) {
    return this.request(`/api/sessions/${sessionId}/generate-name`, {
      method: 'POST',
      body: JSON.stringify({ prompt, model }),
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

  async setActiveProject(projectId: string | null) {
    return this.request('/api/projects/active', {
      method: 'PUT',
      body: JSON.stringify({ projectId }),
    });
  }

  async getProjectDashboard(projectId: string) {
    return this.request(`/api/projects/${projectId}/dashboard`);
  }

  // Git operations
  async getGitStatus(projectPath: string) {
    return this.request('/api/git/status', {
      method: 'POST',
      body: JSON.stringify({ projectPath }),
    });
  }

  async getGitDiff(sessionId: string) {
    return this.request(`/api/git/diff/${sessionId}`);
  }

  async rebaseFromMain(sessionId: string) {
    return this.request(`/api/git/rebase-from-main/${sessionId}`, {
      method: 'POST',
    });
  }

  async squashAndRebase(sessionId: string, commitMessage: string) {
    return this.request(`/api/git/squash-and-rebase/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify({ commitMessage }),
    });
  }

  async getCommitLog(sessionId: string) {
    return this.request(`/api/git/commit-log/${sessionId}`);
  }

  async runGitCommand(sessionId: string, command: string) {
    return this.request(`/api/git/run-command/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify({ command }),
    });
  }

  // Configuration
  async getConfig() {
    return this.request('/api/config');
  }

  async updateConfig(config: any) {
    return this.request('/api/config', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
  }

  async checkClaudeCodeVersion() {
    return this.request('/api/config/check-claude-code');
  }

  // File operations
  async readFile(path: string) {
    return this.request('/api/files/read', {
      method: 'POST',
      body: JSON.stringify({ path }),
    });
  }

  async writeFile(path: string, content: string) {
    return this.request('/api/files/write', {
      method: 'POST',
      body: JSON.stringify({ path, content }),
    });
  }

  async listDirectory(path: string) {
    return this.request('/api/files/list', {
      method: 'POST',
      body: JSON.stringify({ path }),
    });
  }

  async getFileStatus(path: string) {
    return this.request('/api/files/status', {
      method: 'POST',
      body: JSON.stringify({ path }),
    });
  }

  // Terminal operations
  async createTerminal(sessionId: string, cwd?: string) {
    return this.request('/api/terminals', {
      method: 'POST',
      body: JSON.stringify({ sessionId, cwd }),
    });
  }

  async sendTerminalInput(terminalId: string, input: string) {
    return this.request(`/api/terminals/${terminalId}/input`, {
      method: 'POST',
      body: JSON.stringify({ input }),
    });
  }

  async resizeTerminal(terminalId: string, cols: number, rows: number) {
    return this.request(`/api/terminals/${terminalId}/resize`, {
      method: 'POST',
      body: JSON.stringify({ cols, rows }),
    });
  }

  async killTerminal(terminalId: string) {
    return this.request(`/api/terminals/${terminalId}`, {
      method: 'DELETE',
    });
  }

  // Prompts
  async getPrompts() {
    return this.request('/api/prompts');
  }

  async getPromptMarkers(sessionId: string) {
    return this.request(`/api/prompts/${sessionId}/markers`);
  }

  // Commit mode
  async getCommitModeSettings() {
    return this.request('/api/commit-mode/settings');
  }

  async updateCommitModeSettings(settings: any) {
    return this.request('/api/commit-mode/settings', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async createCommit(sessionId: string, message: string, files: string[]) {
    return this.request(`/api/commit-mode/commit/${sessionId}`, {
      method: 'POST',
      body: JSON.stringify({ message, files }),
    });
  }

  // Version info
  async getVersion() {
    return this.request('/api/version');
  }

  async checkForUpdates() {
    return this.request('/api/version/check-updates');
  }
}

// Create singleton instance
const webApiService = new WebApiService();
export default webApiService;