import React, { useState, useEffect } from 'react';
// Import stores at the top
import { useSessionStore } from './stores/sessionStore';
import { useConfigStore } from './stores/configStore';
import { useErrorStore } from './stores/errorStore';
// Now actually import and use the IPC hook
import { useIPCEvents } from './hooks/useIPCEvents';

function AppMinimal() {
  const [stage, setStage] = useState('initial');
  const [error, setError] = useState<string | null>(null);
  const [ipcTestResult, setIpcTestResult] = useState<string>('not tested');
  
  // Try using the stores as hooks
  let sessions: any[] = [];
  let isLoaded = false;
  
  try {
    const sessionStore = useSessionStore();
    sessions = sessionStore.sessions || [];
    isLoaded = sessionStore.isLoaded || false;
  } catch (e) {
    console.error('[AppMinimal] Failed to use session store hook:', e);
  }
  
  // Now try to actually use the IPC events hook
  try {
    setStage('Calling useIPCEvents hook...');
    useIPCEvents();
    setIpcTestResult('IPC hook works!');
  } catch (e) {
    console.error('[AppMinimal] IPC hook failed:', e);
    setIpcTestResult('IPC hook crashed: ' + (e instanceof Error ? e.message : String(e)));
    setError(e instanceof Error ? e.message : String(e));
  }
  
  useEffect(() => {
    console.log('[AppMinimal] Component mounted');
    
    // Test IPC Events hook in isolation
    const testIPCEvents = async () => {
      try {
        setStage('Testing IPC events hook...');
        const { useIPCEvents } = await import('./hooks/useIPCEvents');
        
        // Don't actually call it as a hook here, just see if we can import it
        setIpcTestResult('IPC hook imported successfully');
        setStage('All tests passed! Sessions: ' + sessions.length);
      } catch (e) {
        console.error('[AppMinimal] IPC Events error:', e);
        setIpcTestResult('IPC hook error: ' + (e instanceof Error ? e.message : String(e)));
        setError(e instanceof Error ? e.message : String(e));
      }
    };
    
    testIPCEvents();
  }, [sessions.length]);
  
  return (
    <div style={{ 
      height: '100vh', 
      backgroundColor: '#1a1a1a', 
      color: 'white', 
      padding: '20px',
      fontFamily: 'monospace'
    }}>
      <div style={{ 
        backgroundColor: error ? 'darkred' : 'green', 
        color: 'white', 
        padding: '20px', 
        borderRadius: '8px',
        maxWidth: '600px'
      }}>
        <h1>Crystal App - Debugging</h1>
        <p>Stage: {stage}</p>
        <p>Time: {new Date().toLocaleTimeString()}</p>
        <p>IPC Test: {ipcTestResult}</p>
        {error && (
          <div style={{ marginTop: '10px', padding: '10px', backgroundColor: 'rgba(0,0,0,0.3)', borderRadius: '4px' }}>
            <strong>Error:</strong>
            <pre style={{ fontSize: '12px', whiteSpace: 'pre-wrap' }}>{error}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default AppMinimal;