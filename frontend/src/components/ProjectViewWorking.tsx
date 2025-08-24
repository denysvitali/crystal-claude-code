import React, { useState, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
// import { ProjectDashboard } from './ProjectDashboard';
// import { API } from '../utils/api';
import { BarChart3, Eye, FolderTree, Terminal as TerminalIcon } from 'lucide-react';
// import { cn } from '../utils/cn';

export type ProjectViewMode = 'dashboard' | 'output' | 'files' | 'terminal';

interface ProjectViewProps {
  projectId: number;
  projectName: string;
  onGitPull: () => void;
  onGitPush: () => void;
  isMerging: boolean;
  onViewModeChange?: (mode: ProjectViewMode) => void;
}

const ProjectViewTabs: React.FC<{ viewMode: ProjectViewMode; setViewMode: (mode: ProjectViewMode) => void }> = ({ viewMode, setViewMode }) => {
  const tabs: { 
    mode: ProjectViewMode; 
    label: string; 
    icon: React.ReactNode;
  }[] = [
    { 
      mode: 'dashboard', 
      label: 'Dashboard', 
      icon: <BarChart3 className="w-4 h-4" />
    },
    { 
      mode: 'output', 
      label: 'Output', 
      icon: <Eye className="w-4 h-4" />
    },
    { 
      mode: 'files', 
      label: 'Files', 
      icon: <FolderTree className="w-4 h-4" />
    },
    { 
      mode: 'terminal', 
      label: 'Terminal', 
      icon: <TerminalIcon className="w-4 h-4" />
    },
  ];

  return (
    <div className="flex items-center bg-surface-secondary" role="tablist">
      {tabs.map(({ mode, label, icon }) => (
        <button
          key={mode}
          role="tab"
          aria-selected={viewMode === mode}
          onClick={() => setViewMode(mode)}
          className={`relative flex items-center gap-2 px-4 py-3 text-sm font-medium transition-all border-b-2 hover:text-gray-200 ${
            viewMode === mode 
              ? "text-white border-blue-500 bg-gradient-to-t from-blue-500/10 to-transparent"
              : "text-gray-400 border-transparent hover:border-gray-600 hover:bg-gray-700/50"
          }`}
        >
          {icon}
          <span>{label}</span>
        </button>
      ))}
    </div>
  );
};

export const ProjectView: React.FC<ProjectViewProps> = ({ 
  projectId, 
  projectName, 
  onGitPull, 
  onGitPush, 
  isMerging,
  onViewModeChange 
}) => {
  const { theme } = useTheme();
  const [viewMode, setViewMode] = useState<ProjectViewMode>('dashboard');
  const [mainRepoSessionId, setMainRepoSessionId] = useState<string | null>(null);
  const [isLoadingSession, setIsLoadingSession] = useState(false);

  // Commented out API calls for now
  // useEffect(() => {
  //   if (viewMode === 'dashboard') {
  //     return;
  //   }
  //   
  //   const getMainRepoSession = async () => {
  //     setIsLoadingSession(true);
  //     try {
  //       const response = await API.sessions.getOrCreateMainRepoSession(projectId);
  //       if (response.success && response.data) {
  //         setMainRepoSessionId(response.data.id);
  //       }
  //     } catch (error) {
  //       console.error('Failed to get main repo session:', error);
  //     } finally {
  //       setIsLoadingSession(false);
  //     }
  //   };
  //   
  //   getMainRepoSession();
  // }, [projectId, viewMode]);

  // Notify parent of view mode changes
  useEffect(() => {
    if (onViewModeChange) {
      onViewModeChange(viewMode);
    }
  }, [viewMode, onViewModeChange]);

  const handleGitPull = async () => {
    if (isMerging) return;
    onGitPull();
  };

  const handleGitPush = async () => {
    if (isMerging) return;
    onGitPush();
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-bg-primary">
      {/* Project Header */}
      <div className="bg-surface-secondary border-b border-border-primary px-4 py-3 flex-shrink-0">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0 relative">
            <h2 className="font-bold text-xl text-text-primary truncate">
              {projectName}
            </h2>
            
            {/* Git Actions for Main Project */}
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <div className="flex flex-wrap items-center gap-2 relative z-20">
                <div className="group relative">
                  <button 
                    onClick={handleGitPull} 
                    disabled={isMerging} 
                    className={`px-3 py-1.5 rounded-full border transition-all flex items-center space-x-2 ${
                      isMerging 
                        ? 'bg-gray-700 border-gray-600 text-gray-500 cursor-not-allowed' 
                        : 'bg-gray-700 border-blue-500 text-blue-400 hover:bg-blue-500/10 hover:border-blue-400'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                    </svg>
                    <span className="text-sm font-medium">Pull from Main</span>
                  </button>
                </div>
                
                <div className="group relative">
                  <button 
                    onClick={handleGitPush} 
                    disabled={isMerging} 
                    className={`px-3 py-1.5 rounded-full border transition-all flex items-center space-x-2 ${
                      isMerging 
                        ? 'bg-gray-700 border-gray-600 text-gray-500 cursor-not-allowed' 
                        : 'bg-gray-700 border-green-500 text-green-400 hover:bg-green-500/10 hover:border-green-400'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 10l7-7m0 0l7 7m-7-7v18" />
                    </svg>
                    <span className="text-sm font-medium">Push to Main</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* View Mode Tabs */}
      <ProjectViewTabs viewMode={viewMode} setViewMode={setViewMode} />

      {/* Content Area */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'dashboard' && (
          <div className="h-full flex items-center justify-center bg-surface-primary">
            <div className="text-center p-8">
              <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                Project Dashboard
              </h3>
              <p className="text-sm text-gray-400 max-w-md">
                Dashboard for project: {projectName}
              </p>
            </div>
          </div>
        )}
        
        {viewMode === 'output' && (
          <div className="h-full flex items-center justify-center bg-surface-primary">
            <div className="text-center p-8">
              <Eye className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                Output View
              </h3>
              <p className="text-sm text-gray-400 max-w-md">
                The output view will show session outputs when implemented.
                This requires fixing the useSessionView hook integration.
              </p>
            </div>
          </div>
        )}
        
        {viewMode === 'files' && (
          <div className="h-full flex items-center justify-center bg-surface-primary">
            <div className="text-center p-8">
              <FolderTree className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                Files View
              </h3>
              <p className="text-sm text-gray-400 max-w-md">
                The file explorer will be available here.
              </p>
            </div>
          </div>
        )}
        
        {viewMode === 'terminal' && (
          <div className="h-full flex items-center justify-center bg-surface-primary">
            <div className="text-center p-8">
              <TerminalIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-white mb-2">
                Terminal View
              </h3>
              <p className="text-sm text-gray-400 max-w-md">
                Terminal access will be available here for running commands in the project directory.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProjectView;