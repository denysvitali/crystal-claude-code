import apiService from '../services/api';

// Web API compatibility layer that mimics Electron's window.electronAPI
export const webElectronAPI = {
  // Session management
  async getAllSessions() {
    return apiService.getAllSessions();
  },

  async getSession(sessionId: string) {
    return apiService.getSession(sessionId);
  },

  async getAllSessionsWithProjects() {
    return apiService.getSessionsWithProjects();
  },

  async getArchivedSessionsWithProjects() {
    return apiService.getArchivedSessionsWithProjects();
  },

  async createSession(request: any) {
    return apiService.createSession(request);
  },

  async deleteSession(sessionId: string) {
    return apiService.deleteSession(sessionId);
  },

  async sendSessionInput(sessionId: string, input: string, images?: any[]) {
    return apiService.sendSessionInput(sessionId, input, images);
  },

  async continueConversation(sessionId: string, input: string, images?: any[]) {
    return apiService.continueConversation(sessionId, input, images);
  },

  async getSessionOutput(sessionId: string) {
    return apiService.getSessionOutput(sessionId);
  },

  async getConversationMessages(sessionId: string) {
    return apiService.getConversationMessages(sessionId);
  },

  async stopSession(sessionId: string) {
    return apiService.stopSession(sessionId);
  },

  // Project management
  async getAllProjects() {
    return apiService.getAllProjects();
  },

  async getProject(projectId: string) {
    return apiService.getProject(projectId);
  },

  async createProject(project: any) {
    return apiService.createProject(project);
  },

  async updateProject(projectId: string, updates: any) {
    return apiService.updateProject(projectId, updates);
  },

  async deleteProject(projectId: string) {
    return apiService.deleteProject(projectId);
  },

  async activateProject(projectId: string) {
    return apiService.activateProject(projectId);
  },

  // Configuration
  async getConfig() {
    return apiService.getConfig();
  },

  async updateConfig(config: any) {
    return apiService.updateConfig(config);
  },

  async getActiveProject() {
    return apiService.getActiveProject();
  },

  // Git operations
  async getGitStatus(sessionId: string) {
    return apiService.getGitStatus(sessionId);
  },

  async getGitDiff(sessionId: string) {
    return apiService.getGitDiff(sessionId);
  },

  async rebaseWorktree(sessionId: string) {
    return apiService.rebaseWorktree(sessionId);
  },

  async squashAndRebase(sessionId: string, commitMessage: string) {
    return apiService.squashAndRebase(sessionId, commitMessage);
  },

  // WebSocket event handlers (these replace IPC event listeners)
  onSessionStatusUpdate(callback: (data: any) => void) {
    return apiService.onSessionStatusUpdate(callback);
  },

  onSessionOutput(callback: (data: any) => void) {
    return apiService.onSessionOutput(callback);
  },

  onSessionCreated(callback: (session: any) => void) {
    return apiService.onSessionCreated(callback);
  },

  onSessionDeleted(callback: (data: any) => void) {
    return apiService.onSessionDeleted(callback);
  },

  onSessionUpdated(callback: (data: any) => void) {
    return apiService.onSessionUpdated(callback);
  },

  // WebSocket subscription management
  subscribeToSession(sessionId: string) {
    return apiService.subscribeToSession(sessionId);
  },

  unsubscribeFromSession(sessionId: string) {
    return apiService.unsubscribeFromSession(sessionId);
  },

  // Clean up listeners
  off(event: string, callback?: any) {
    return apiService.off(event, callback);
  },

  // Platform info (mocked for web)
  platform: 'web' as const,
  
  // Stub methods that don't apply to web version
  async showItemInFolder() {
    console.warn('showItemInFolder not available in web version');
  },

  async openExternal(url: string) {
    window.open(url, '_blank');
  },

  async getVersion() {
    return { success: true, data: '0.2.2-web' };
  }
};

// Install the compatibility layer globally for existing code
declare global {
  interface Window {
    electronAPI: typeof webElectronAPI;
  }
}

// Only install if running in web environment (not Electron)
if (typeof window !== 'undefined' && !window.electronAPI) {
  window.electronAPI = webElectronAPI;
}