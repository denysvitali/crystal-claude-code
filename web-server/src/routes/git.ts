import { Express, Request, Response } from 'express';
import { AppServices } from './index';

export function setupGitRoutes(app: Express, services: AppServices) {
  const { gitDiffManager, worktreeManager, db: databaseService } = services;

  // Get git status for worktree
  app.get('/api/git/status/:sessionId', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const session = databaseService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      
      const status = await worktreeManager.getWorktreeStatus(session.worktree_path);
      res.json({ success: true, data: status });
    } catch (error) {
      console.error('Failed to get git status:', error);
      res.status(500).json({ success: false, error: 'Failed to get git status' });
    }
  });

  // Get git diff for worktree
  app.get('/api/git/diff/:sessionId', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const session = databaseService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      
      const diff = await gitDiffManager.getWorktreeDiff(session.worktree_path);
      res.json({ success: true, data: diff });
    } catch (error) {
      console.error('Failed to get git diff:', error);
      res.status(500).json({ success: false, error: 'Failed to get git diff' });
    }
  });

  // Rebase worktree from main
  app.post('/api/git/rebase/:sessionId', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const session = databaseService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      
      const result = await worktreeManager.rebaseFromMain(session.worktree_path);
      res.json(result);
    } catch (error) {
      console.error('Failed to rebase worktree:', error);
      res.status(500).json({ success: false, error: 'Failed to rebase worktree' });
    }
  });

  // Squash and rebase to main
  app.post('/api/git/squash-rebase/:sessionId', async (req: Request, res: Response) => {
    try {
      const sessionId = req.params.id;
      const { commitMessage } = req.body;
      const session = databaseService.getSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ success: false, error: 'Session not found' });
      }
      
      const result = await worktreeManager.squashAndRebaseToMain(
        session.worktree_path, 
        commitMessage
      );
      res.json(result);
    } catch (error) {
      console.error('Failed to squash and rebase:', error);
      res.status(500).json({ success: false, error: 'Failed to squash and rebase' });
    }
  });
}