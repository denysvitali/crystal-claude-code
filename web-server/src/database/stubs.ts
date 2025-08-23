// Database method stubs for development
export function addDatabaseStubs(db: any) {
  // Add missing methods that routes expect
  if (!db.getAllProjects) {
    db.getAllProjects = () => [];
  }
  
  if (!db.getProject) {
    db.getProject = (id: string) => null;
  }
  
  if (!db.createProject) {
    db.createProject = (project: any) => ({ id: 'stub-project', ...project });
  }
  
  if (!db.updateProject) {
    db.updateProject = (id: string, updates: any) => ({ id, ...updates });
  }
  
  if (!db.deleteProject) {
    db.deleteProject = (id: string) => true;
  }
  
  if (!db.getSessionsForProject) {
    db.getSessionsForProject = (projectId: string) => [];
  }
  
  if (!db.getFoldersForProject) {
    db.getFoldersForProject = (projectId: string) => [];
  }
  
  if (!db.getArchivedSessions) {
    db.getArchivedSessions = (projectId: string) => [];
  }
  
  if (!db.getSession) {
    db.getSession = (id: string) => null;
  }
  
  if (!db.getConversationMessages) {
    db.getConversationMessages = (sessionId: string) => [];
  }
  
  if (!db.close) {
    db.close = () => {};
  }
  
  return db;
}