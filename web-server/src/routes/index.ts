import { Express } from 'express';
import { setupProjectRoutes } from './projects';
import { setupSessionRoutes } from './sessions';
import { setupGitRoutes } from './git';
import { setupConfigRoutes } from './config';

export interface AppServices {
  db: any;
  taskQueue: any;
  configManager: any;
  sessionManager: any;
  worktreeManager: any;
  gitDiffManager: any;
  claudeCodeManager: any;
  logger: any;
}

export function setupRoutes(app: Express, services: AppServices) {
  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // API routes
  setupProjectRoutes(app, services);
  setupSessionRoutes(app, services);
  setupGitRoutes(app, services);
  setupConfigRoutes(app, services);
}