import { Express, Request, Response } from 'express';
import { AppServices } from './index';
import type { CreateSessionRequest } from '../types/session';

export function setupSessionRoutes(app: Express, services: AppServices) {
  const { sessionManager, db: databaseService } = services;
  
  // Early return if sessionManager not available
  if (!sessionManager) {
    app.get('/api/sessions*', (req, res) => {
      res.status(503).json({ success: false, error: 'Session management not available yet' });
    });
    app.post('/api/sessions*', (req, res) => {
      res.status(503).json({ success: false, error: 'Session management not available yet' });
    });
    app.delete('/api/sessions*', (req, res) => {
      res.status(503).json({ success: false, error: 'Session management not available yet' });
    });
    return;
  }

  // Get all sessions
  app.get('/api/sessions', async (req: Request, res: Response) => {
    try {
      const sessions = await sessionManager.getAllSessions();
      res.json({ success: true, data: sessions });
    } catch (error) {
      console.error('Failed to get sessions:', error);
      res.status(500).json({ success: false, error: 'Failed to get sessions' });
    }
  });

  // Get specific session
  app.get('/api/sessions/:id', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      console.log('[API] GET /api/sessions/:id called for sessionId:', sessionId);
      
      const session = await sessionManager.getSession(sessionId);
      console.log('[API] Session result:', session ? `Found session ${session.id}` : 'Session not found');

      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      res.json({ success: true, data: session });
    } catch (error) {
      console.error('Failed to get session:', error);
      res.status(500).json({ success: false, error: 'Failed to get session' });
    }
  });

  // Get all sessions with projects
  app.get('/api/sessions/with-projects', async (req: Request, res: Response) => {
    try {
      const allProjects = databaseService.getAllProjects();
      const projectsWithSessions = allProjects.map((project: any) => {
        const sessions = sessionManager.getSessionsForProject(project.id);
        const folders = databaseService.getFoldersForProject(project.id);
        const convertedFolders = folders.map((folder: any) => ({
          id: folder.id,
          name: folder.name,
          path: folder.path,
          projectId: folder.project_id,
          createdAt: folder.created_at,
          updatedAt: folder.updated_at
        }));
        return {
          ...project,
          sessions,
          folders: convertedFolders
        };
      });
      res.json({ success: true, data: projectsWithSessions });
    } catch (error) {
      console.error('Failed to get sessions with projects:', error);
      res.status(500).json({ success: false, error: 'Failed to get sessions with projects' });
    }
  });

  // Get archived sessions with projects
  app.get('/api/sessions/archived/with-projects', async (req: Request, res: Response) => {
    try {
      const allProjects = databaseService.getAllProjects();
      const projectsWithArchivedSessions = allProjects.map((project: any) => {
        const archivedSessions = databaseService.getArchivedSessions(project.id);
        return {
          ...project,
          sessions: archivedSessions,
          folders: []
        };
      }).filter((project: any) => project.sessions.length > 0);
      
      res.json({ success: true, data: projectsWithArchivedSessions });
    } catch (error) {
      console.error('Failed to get archived sessions with projects:', error);
      res.status(500).json({ success: false, error: 'Failed to get archived sessions with projects' });
    }
  });

  // Create session
  app.post('/api/sessions', async (req: Request, res: Response) => {
    try {
      const request: CreateSessionRequest = req.body;
      console.log('[API] POST /api/sessions called with request:', request);
      
      let targetProject;

      if (request.projectId) {
        targetProject = databaseService.getProject(request.projectId);
        if (!targetProject) {
          return res.status(404).json({ success: false, error: 'Project not found' });
        }
      } else {
        targetProject = sessionManager.getActiveProject();
        if (!targetProject) {
          return res.status(400).json({ success: false, error: 'No active project found' });
        }
      }

      const sessions = await sessionManager.createSessions(request, targetProject);
      console.log('[API] Created sessions:', sessions.map((s: any) => s.id));
      
      res.json({ success: true, data: sessions });
    } catch (error) {
      console.error('Failed to create session:', error);
      res.status(500).json({ success: false, error: 'Failed to create session' });
    }
  });

  // Delete/Archive session
  app.delete('/api/sessions/:id', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const result = await sessionManager.deleteSession(sessionId);
      
      if (result.success) {
        res.json(result);
      } else {
        res.status(500).json(result);
      }
    } catch (error) {
      console.error('Failed to delete session:', error);
      res.status(500).json({ success: false, error: 'Failed to delete session' });
    }
  });

  // Send input to session
  app.post('/api/sessions/:id/input', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const { input, images } = req.body;
      
      const result = await sessionManager.sendInput(sessionId, input, images);
      res.json(result);
    } catch (error) {
      console.error('Failed to send input to session:', error);
      res.status(500).json({ success: false, error: 'Failed to send input' });
    }
  });

  // Continue conversation
  app.post('/api/sessions/:id/continue', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const { input, images } = req.body;
      
      const result = await sessionManager.continueConversation(sessionId, input, images);
      res.json(result);
    } catch (error) {
      console.error('Failed to continue conversation:', error);
      res.status(500).json({ success: false, error: 'Failed to continue conversation' });
    }
  });

  // Get session output
  app.get('/api/sessions/:id/output', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const output = sessionManager.getSessionOutput(sessionId);
      res.json({ success: true, data: output });
    } catch (error) {
      console.error('Failed to get session output:', error);
      res.status(500).json({ success: false, error: 'Failed to get session output' });
    }
  });

  // Get conversation messages
  app.get('/api/sessions/:id/conversation', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const messages = databaseService.getConversationMessages(sessionId);
      res.json({ success: true, data: messages });
    } catch (error) {
      console.error('Failed to get conversation messages:', error);
      res.status(500).json({ success: false, error: 'Failed to get conversation messages' });
    }
  });

  // Stop session
  app.post('/api/sessions/:id/stop', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const result = await sessionManager.stopSession(sessionId);
      res.json(result);
    } catch (error) {
      console.error('Failed to stop session:', error);
      res.status(500).json({ success: false, error: 'Failed to stop session' });
    }
  });
}