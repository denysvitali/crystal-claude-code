import { Express, Request, Response } from 'express';
import { AppServices } from './index';

export function setupProjectRoutes(app: Express, services: AppServices) {
  const { db: databaseService, configManager } = services;

  // Get all projects
  app.get('/api/projects', async (req: Request, res: Response) => {
    try {
      const projects = databaseService.getAllProjects();
      res.json({ success: true, data: projects });
    } catch (error) {
      console.error('Failed to get projects:', error);
      res.status(500).json({ success: false, error: 'Failed to get projects' });
    }
  });

  // Get specific project
  app.get('/api/projects/:id', async (req: Request, res: Response) => {
    try {
      const projectId = req.params.id;
      const project = databaseService.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }
      
      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Failed to get project:', error);
      res.status(500).json({ success: false, error: 'Failed to get project' });
    }
  });

  // Create project
  app.post('/api/projects', async (req: Request, res: Response) => {
    try {
      const { name, path, systemPrompt, runCommand, buildCommand } = req.body;
      
      const project = databaseService.createProject(
        name || 'New Project',
        path || process.cwd(),
        systemPrompt || '',
        runCommand || '',
        buildCommand || '',
        'ignore', // defaultPermissionMode
        '', // openIdeCommand
        'disabled', // commitMode
        '', // commitStructuredPromptTemplate
        '' // commitCheckpointPrefix
      );
      
      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Failed to create project:', error);
      res.status(500).json({ success: false, error: 'Failed to create project' });
    }
  });

  // Update project
  app.put('/api/projects/:id', async (req: Request, res: Response) => {
    try {
      const projectId = req.params.id;
      const updates = req.body;
      
      const project = databaseService.updateProject(projectId, updates);
      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Failed to update project:', error);
      res.status(500).json({ success: false, error: 'Failed to update project' });
    }
  });

  // Delete project
  app.delete('/api/projects/:id', async (req: Request, res: Response) => {
    try {
      const projectId = req.params.id;
      
      // Check if project has sessions
      const sessions = databaseService.getSessionsForProject(projectId);
      if (sessions.length > 0) {
        return res.status(400).json({ 
          success: false, 
          error: 'Cannot delete project with existing sessions' 
        });
      }
      
      databaseService.deleteProject(projectId);
      res.json({ success: true });
    } catch (error) {
      console.error('Failed to delete project:', error);
      res.status(500).json({ success: false, error: 'Failed to delete project' });
    }
  });

  // Set active project
  app.post('/api/projects/:id/activate', async (req: Request, res: Response) => {
    try {
      const projectId = req.params.id;
      const project = databaseService.getProject(projectId);
      
      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }
      
      configManager.setActiveProject(project);
      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Failed to activate project:', error);
      res.status(500).json({ success: false, error: 'Failed to activate project' });
    }
  });
}