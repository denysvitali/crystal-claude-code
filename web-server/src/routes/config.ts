import { Express, Request, Response } from 'express';
import { AppServices } from './index';

export function setupConfigRoutes(app: Express, services: AppServices) {
  const { configManager } = services;

  // Get current configuration
  app.get('/api/config', async (req: Request, res: Response) => {
    try {
      const config = configManager.getConfig();
      res.json({ success: true, data: config });
    } catch (error) {
      console.error('Failed to get config:', error);
      res.status(500).json({ success: false, error: 'Failed to get config' });
    }
  });

  // Update configuration
  app.post('/api/config', async (req: Request, res: Response) => {
    try {
      const updates = req.body;
      configManager.updateConfig(updates);
      const config = configManager.getConfig();
      res.json({ success: true, data: config });
    } catch (error) {
      console.error('Failed to update config:', error);
      res.status(500).json({ success: false, error: 'Failed to update config' });
    }
  });

  // Get active project
  app.get('/api/config/active-project', async (req: Request, res: Response) => {
    try {
      const activeProject = configManager.getActiveProject();
      res.json({ success: true, data: activeProject });
    } catch (error) {
      console.error('Failed to get active project:', error);
      res.status(500).json({ success: false, error: 'Failed to get active project' });
    }
  });
}