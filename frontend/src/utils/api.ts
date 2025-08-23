// Utility for making API calls using unified API (works with both Electron and Web)

import unifiedAPI from '../services/unifiedApi';

// Type for IPC response
export interface IPCResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  details?: string;
  command?: string;
}

// Check if we're running in Electron
const isElectron = () => {
  return unifiedAPI.isElectron();
};

// Wrapper class for API calls that provides error handling and consistent interface
export class API {
  // Session management
  static sessions = {
    getAll: () => unifiedAPI.sessions.getAll(),
    getAllWithProjects: () => unifiedAPI.sessions.getAllWithProjects(),
    getArchivedWithProjects: () => unifiedAPI.sessions.getArchivedWithProjects(),
    get: (sessionId: string) => unifiedAPI.sessions.get(sessionId),
    create: (request: any) => unifiedAPI.sessions.create(request),
    delete: (sessionId: string) => unifiedAPI.sessions.delete(sessionId),
    sendInput: (sessionId: string, input: string) => unifiedAPI.sessions.sendInput(sessionId, input),
    continue: (sessionId: string, input: string, projectPath: string) => unifiedAPI.sessions.continue(sessionId, input, projectPath),
    getOutput: (sessionId: string) => unifiedAPI.sessions.getOutput(sessionId),
    getConversation: (sessionId: string) => unifiedAPI.sessions.getConversation(sessionId),
    // Add more methods as needed...
  };

  // Project management
  static projects = {
    getAll: () => unifiedAPI.projects.getAll(),
    get: (projectId: string) => unifiedAPI.projects.get(projectId),
    create: (project: any) => unifiedAPI.projects.create(project),
    update: (projectId: string, updates: any) => unifiedAPI.projects.update(projectId, updates),
    delete: (projectId: string) => unifiedAPI.projects.delete(projectId),
    setActive: (projectId: string | null) => unifiedAPI.projects.setActive(projectId),
    getDashboard: (projectId: string) => unifiedAPI.projects.getDashboard(projectId),
  };

  // Git operations
  static git = {
    getStatus: (projectPath: string) => unifiedAPI.git.getStatus(projectPath),
    getDiff: (sessionId: string) => unifiedAPI.git.getDiff(sessionId),
    rebaseFromMain: (sessionId: string) => unifiedAPI.git.rebaseFromMain(sessionId),
    squashAndRebase: (sessionId: string, commitMessage: string) => unifiedAPI.git.squashAndRebase(sessionId, commitMessage),
    getCommitLog: (sessionId: string) => unifiedAPI.git.getCommitLog(sessionId),
    runCommand: (sessionId: string, command: string) => unifiedAPI.git.runCommand(sessionId, command),
  };

  // Configuration
  static config = {
    get: () => unifiedAPI.config.get(),
    update: (config: any) => unifiedAPI.config.update(config),
  };

  // Add other API sections as needed...
}

// Export the unified API for direct use
export { unifiedAPI };
