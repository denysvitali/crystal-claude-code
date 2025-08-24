// Unified API that works with both Electron and Web backends

import webApiService, { WebApiService } from './webApi';

// Check if we're running in Electron
const isElectron = () => {
  return typeof window !== 'undefined' && window.electronAPI;
};

// Create a unified API interface that delegates to the appropriate backend
class UnifiedAPI {
  private webApi: WebApiService = webApiService;

  // Helper to determine which API to use
  private get api() {
    return isElectron() ? window.electronAPI : this.webApi;
  }

  // Session management
  sessions = {
    getAll: async () => {
      if (isElectron()) {
        return window.electronAPI.sessions.getAll();
      }
      return this.webApi.getAllSessions();
    },

    getAllWithProjects: async () => {
      if (isElectron()) {
        return window.electronAPI.sessions.getAllWithProjects();
      }
      return this.webApi.getSessionsWithProjects();
    },

    getArchivedWithProjects: async () => {
      if (isElectron()) {
        return window.electronAPI.sessions.getArchivedWithProjects();
      }
      return this.webApi.getArchivedSessionsWithProjects();
    },

    get: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.get(sessionId);
      }
      return this.webApi.getSession(sessionId);
    },

    create: async (request: any) => {
      if (isElectron()) {
        return window.electronAPI.sessions.create(request);
      }
      return this.webApi.createSession(request);
    },

    delete: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.delete(sessionId);
      }
      return this.webApi.deleteSession(sessionId);
    },

    sendInput: async (sessionId: string, input: string, images?: any[]) => {
      if (isElectron()) {
        return window.electronAPI.sessions.sendInput(sessionId, input, images);
      }
      return this.webApi.sendSessionInput(sessionId, input, images);
    },

    getOutput: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.getOutput(sessionId);
      }
      return this.webApi.getSessionOutput(sessionId);
    },

    getConversation: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.getConversation(sessionId);
      }
      return this.webApi.getSessionConversation(sessionId);
    },

    continue: async (sessionId: string, input: string, projectPath: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.continue(sessionId, input, projectPath);
      }
      return this.webApi.continueSession(sessionId, input, projectPath);
    },

    updateViewState: async (sessionId: string, viewState: any) => {
      if (isElectron()) {
        return window.electronAPI.sessions.updateViewState(sessionId, viewState);
      }
      return this.webApi.updateSessionViewState(sessionId, viewState);
    },

    archive: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.archive(sessionId);
      }
      return this.webApi.archiveSession(sessionId);
    },

    setFavorite: async (sessionId: string, isFavorite: boolean) => {
      if (isElectron()) {
        return window.electronAPI.sessions.setFavorite(sessionId, isFavorite);
      }
      return this.webApi.setSessionFavorite(sessionId, isFavorite);
    },

    getRunScriptOutput: async (sessionId: string, timestamp: number) => {
      if (isElectron()) {
        return window.electronAPI.sessions.getRunScriptOutput(sessionId, timestamp);
      }
      return this.webApi.getRunScriptOutput(sessionId, timestamp);
    },

    generateName: async (sessionId: string, prompt: string, model?: string) => {
      if (isElectron()) {
        return window.electronAPI.sessions.generateName(sessionId, prompt, model);
      }
      return this.webApi.generateSessionName(sessionId, prompt, model);
    },
  };

  // Project management
  projects = {
    getAll: async () => {
      if (isElectron()) {
        return window.electronAPI.projects.getAll();
      }
      return this.webApi.getAllProjects();
    },

    get: async (projectId: string) => {
      if (isElectron()) {
        return window.electronAPI.projects.get(projectId);
      }
      return this.webApi.getProject(projectId);
    },

    create: async (project: any) => {
      if (isElectron()) {
        return window.electronAPI.projects.create(project);
      }
      return this.webApi.createProject(project);
    },

    update: async (projectId: string, updates: any) => {
      if (isElectron()) {
        return window.electronAPI.projects.update(projectId, updates);
      }
      return this.webApi.updateProject(projectId, updates);
    },

    delete: async (projectId: string) => {
      if (isElectron()) {
        return window.electronAPI.projects.delete(projectId);
      }
      return this.webApi.deleteProject(projectId);
    },

    setActive: async (projectId: string | null) => {
      if (isElectron()) {
        return window.electronAPI.projects.setActive(projectId);
      }
      return this.webApi.setActiveProject(projectId);
    },

    getDashboard: async (projectId: string) => {
      if (isElectron()) {
        return window.electronAPI.projects.getDashboard(projectId);
      }
      return this.webApi.getProjectDashboard(projectId);
    },
  };

  // Git operations
  git = {
    getStatus: async (projectPath: string) => {
      if (isElectron()) {
        return window.electronAPI.git.getStatus(projectPath);
      }
      return this.webApi.getGitStatus(projectPath);
    },

    getDiff: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.git.getDiff(sessionId);
      }
      return this.webApi.getGitDiff(sessionId);
    },

    rebaseFromMain: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.git.rebaseFromMain(sessionId);
      }
      return this.webApi.rebaseFromMain(sessionId);
    },

    squashAndRebase: async (sessionId: string, commitMessage: string) => {
      if (isElectron()) {
        return window.electronAPI.git.squashAndRebase(sessionId, commitMessage);
      }
      return this.webApi.squashAndRebase(sessionId, commitMessage);
    },

    getCommitLog: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.git.getCommitLog(sessionId);
      }
      return this.webApi.getCommitLog(sessionId);
    },

    runCommand: async (sessionId: string, command: string) => {
      if (isElectron()) {
        return window.electronAPI.git.runCommand(sessionId, command);
      }
      return this.webApi.runGitCommand(sessionId, command);
    },
  };

  // Configuration
  config = {
    get: async () => {
      if (isElectron()) {
        return window.electronAPI.config.get();
      }
      return this.webApi.getConfig();
    },

    update: async (config: any) => {
      if (isElectron()) {
        return window.electronAPI.config.update(config);
      }
      return this.webApi.updateConfig(config);
    },

    checkClaudeCodeVersion: async () => {
      if (isElectron()) {
        return window.electronAPI.config.checkClaudeCodeVersion();
      }
      return this.webApi.checkClaudeCodeVersion();
    },
  };

  // File operations
  files = {
    read: async (path: string) => {
      if (isElectron()) {
        return window.electronAPI.files.read(path);
      }
      return this.webApi.readFile(path);
    },

    write: async (path: string, content: string) => {
      if (isElectron()) {
        return window.electronAPI.files.write(path, content);
      }
      return this.webApi.writeFile(path, content);
    },

    list: async (path: string) => {
      if (isElectron()) {
        return window.electronAPI.files.list(path);
      }
      return this.webApi.listDirectory(path);
    },

    getStatus: async (path: string) => {
      if (isElectron()) {
        return window.electronAPI.files.getStatus(path);
      }
      return this.webApi.getFileStatus(path);
    },
  };

  // Terminal operations
  terminals = {
    create: async (sessionId: string, cwd?: string) => {
      if (isElectron()) {
        return window.electronAPI.terminals.create(sessionId, cwd);
      }
      return this.webApi.createTerminal(sessionId, cwd);
    },

    sendInput: async (terminalId: string, input: string) => {
      if (isElectron()) {
        return window.electronAPI.terminals.sendInput(terminalId, input);
      }
      return this.webApi.sendTerminalInput(terminalId, input);
    },

    resize: async (terminalId: string, cols: number, rows: number) => {
      if (isElectron()) {
        return window.electronAPI.terminals.resize(terminalId, cols, rows);
      }
      return this.webApi.resizeTerminal(terminalId, cols, rows);
    },

    kill: async (terminalId: string) => {
      if (isElectron()) {
        return window.electronAPI.terminals.kill(terminalId);
      }
      return this.webApi.killTerminal(terminalId);
    },
  };

  // Prompts
  prompts = {
    getAll: async () => {
      if (isElectron()) {
        return window.electronAPI.prompts.getAll();
      }
      return this.webApi.getPrompts();
    },

    getMarkers: async (sessionId: string) => {
      if (isElectron()) {
        return window.electronAPI.prompts.getMarkers(sessionId);
      }
      return this.webApi.getPromptMarkers(sessionId);
    },
  };

  // Commit mode
  commitMode = {
    getSettings: async () => {
      if (isElectron()) {
        return window.electronAPI.commitMode.getSettings();
      }
      return this.webApi.getCommitModeSettings();
    },

    updateSettings: async (settings: any) => {
      if (isElectron()) {
        return window.electronAPI.commitMode.updateSettings(settings);
      }
      return this.webApi.updateCommitModeSettings(settings);
    },

    createCommit: async (sessionId: string, message: string, files: string[]) => {
      if (isElectron()) {
        return window.electronAPI.commitMode.createCommit(sessionId, message, files);
      }
      return this.webApi.createCommit(sessionId, message, files);
    },
  };

  // Version info
  version = {
    get: async () => {
      if (isElectron()) {
        return window.electronAPI.version.get();
      }
      return this.webApi.getVersion();
    },

    checkForUpdates: async () => {
      if (isElectron()) {
        return window.electronAPI.version.checkForUpdates();
      }
      return this.webApi.checkForUpdates();
    },
  };

  // Event handling (unified interface for both IPC and WebSocket events)
  events = {
    onSessionCreated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionCreated(handler);
      }
      // For web, return a no-op unsubscribe function
      this.webApi.on('session:created', handler);
      return () => this.webApi.off('session:created', handler);
    },
    onSessionUpdated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionUpdated(handler);
      }
      this.webApi.on('session:updated', handler);
      return () => this.webApi.off('session:updated', handler);
    },
    onSessionDeleted: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionDeleted(handler);
      }
      this.webApi.on('session:deleted', handler);
      return () => this.webApi.off('session:deleted', handler);
    },
    onSessionsLoaded: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionsLoaded(handler);
      }
      this.webApi.on('sessions:loaded', handler);
      return () => this.webApi.off('sessions:loaded', handler);
    },
    onSessionOutput: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionOutput(handler);
      }
      this.webApi.on('session:output', handler);
      return () => this.webApi.off('session:output', handler);
    },
    onSessionOutputAvailable: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onSessionOutputAvailable(handler);
      }
      this.webApi.on('session:output-available', handler);
      return () => this.webApi.off('session:output-available', handler);
    },
    onTerminalOutput: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onTerminalOutput(handler);
      }
      this.webApi.on('terminal:output', handler);
      return () => this.webApi.off('terminal:output', handler);
    },
    onZombieProcessesDetected: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onZombieProcessesDetected(handler);
      }
      this.webApi.on('zombie:processes', handler);
      return () => this.webApi.off('zombie:processes', handler);
    },
    onGitStatusUpdated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onGitStatusUpdated(handler);
      }
      this.webApi.on('git:status-updated', handler);
      return () => this.webApi.off('git:status-updated', handler);
    },
    onGitStatusLoading: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onGitStatusLoading?.(handler);
      }
      this.webApi.on('git:status-loading', handler);
      return () => this.webApi.off('git:status-loading', handler);
    },
    onGitStatusLoadingBatch: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onGitStatusLoadingBatch?.(handler);
      }
      this.webApi.on('git:status-loading-batch', handler);
      return () => this.webApi.off('git:status-loading-batch', handler);
    },
    onGitStatusUpdatedBatch: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onGitStatusUpdatedBatch?.(handler);
      }
      this.webApi.on('git:status-updated-batch', handler);
      return () => this.webApi.off('git:status-updated-batch', handler);
    },
    onProjectUpdated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onProjectUpdated?.(handler);
      }
      this.webApi.on('project:updated', handler);
      return () => this.webApi.off('project:updated', handler);
    },
    onFolderCreated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onFolderCreated?.(handler);
      }
      this.webApi.on('folder:created', handler);
      return () => this.webApi.off('folder:created', handler);
    },
    onFolderUpdated: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onFolderUpdated?.(handler);
      }
      this.webApi.on('folder:updated', handler);
      return () => this.webApi.off('folder:updated', handler);
    },
    onVersionUpdateAvailable: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onVersionUpdateAvailable?.(handler);
      }
      this.webApi.on('version:update-available', handler);
      return () => this.webApi.off('version:update-available', handler);
    },
    onUpdaterCheckingForUpdate: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterCheckingForUpdate?.(handler);
      }
      // No-op for web
      return () => {};
    },
    onUpdaterUpdateAvailable: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterUpdateAvailable?.(handler);
      }
      // No-op for web
      return () => {};
    },
    onUpdaterUpdateNotAvailable: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterUpdateNotAvailable?.(handler);
      }
      // No-op for web
      return () => {};
    },
    onUpdaterDownloadProgress: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterDownloadProgress?.(handler);
      }
      // No-op for web
      return () => {};
    },
    onUpdaterUpdateDownloaded: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterUpdateDownloaded?.(handler);
      }
      // No-op for web
      return () => {};
    },
    onUpdaterError: (handler: Function) => {
      if (isElectron() && window.electronAPI?.events) {
        return window.electronAPI.events.onUpdaterError?.(handler);
      }
      // No-op for web
      return () => {};
    },
  };

  on(event: string, handler: Function) {
    if (isElectron()) {
      window.electronAPI?.on?.(event, handler);
    } else {
      this.webApi.on(event, handler);
    }
  }

  off(event: string, handler: Function) {
    if (isElectron()) {
      window.electronAPI?.off?.(event, handler);
    } else {
      this.webApi.off(event, handler);
    }
  }

  // Utility methods
  isElectron() {
    return isElectron();
  }

  getEnvironment() {
    return isElectron() ? 'electron' : 'web';
  }
}

// Export singleton instance
const unifiedAPI = new UnifiedAPI();
export default unifiedAPI;

// Also export the class for testing
export { UnifiedAPI };