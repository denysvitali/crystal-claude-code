import React, { useState } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useSessionView } from '../hooks/useSessionView';
import { useSessionStore } from '../stores/sessionStore';

interface ProjectViewProps {
  projectId: number;
  projectName: string;
  onGitPull: () => void;
  onGitPush: () => void;
  isMerging: boolean;
  onViewModeChange?: (mode: any) => void;
}

export const ProjectView: React.FC<ProjectViewProps> = ({ 
  projectId, 
  projectName, 
  onGitPull, 
  onGitPush, 
  isMerging,
  onViewModeChange 
}) => {
  // Test 1: Add theme hook
  const { theme } = useTheme();
  
  // Test 2: Add basic state
  const [viewMode, setViewMode] = useState<string>('dashboard');
  
  // Test 3: Comment this out for now - can't call hooks conditionally
  // We'll test by actually using it
  const testSession = {
    id: 'test-session',
    name: 'Test Session',
    projectId: projectId,
    status: 'running' as const,
    archived: false,
    isMainRepo: true,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString()
  } as any;
  
  // THIS LINE WILL CRASH IF useSessionView IS THE PROBLEM
  // Testing now:
  const hook = useSessionView(testSession);
  
  const hookWorking = true; // Hook was called successfully
  const hookError = null;
  
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-900">
      <div className="bg-green-500 text-white p-4 text-lg font-bold">
        ProjectView is rendering with hooks!
        <br />
        Project: {projectName} (ID: {projectId})
        <br />
        Theme: {theme}, View Mode: {viewMode}
      </div>
      
      <div className="flex gap-2 p-4 bg-gray-800">
        <button 
          onClick={() => setViewMode('dashboard')}
          className={`px-4 py-2 rounded ${viewMode === 'dashboard' ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'}`}
        >
          Dashboard
        </button>
        <button 
          onClick={() => setViewMode('output')}
          className={`px-4 py-2 rounded ${viewMode === 'output' ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'}`}
        >
          Output
        </button>
        <button 
          onClick={() => setViewMode('files')}
          className={`px-4 py-2 rounded ${viewMode === 'files' ? 'bg-blue-500 text-white' : 'bg-gray-600 text-gray-300'}`}
        >
          Files
        </button>
      </div>
      
      <div className="flex-1 bg-gray-700 p-4">
        <p className="text-white">Basic hooks are working! Theme and state are functional.</p>
        <p className="text-gray-300 mt-2">Current view mode: {viewMode}</p>
        
        <div className="mt-4 p-4 bg-gray-800 rounded">
          <p className="text-yellow-400 font-bold">useSessionView Hook Test:</p>
          {hookWorking ? (
            <p className="text-green-400">✓ Hook is working!</p>
          ) : (
            <div>
              <p className="text-red-400">✗ Hook crashed!</p>
              <p className="text-red-300 text-sm mt-1">Error: {hookError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectView;