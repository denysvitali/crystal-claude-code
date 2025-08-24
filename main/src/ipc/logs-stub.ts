// Stub version of logs module for standalone server
export function addSessionLog(sessionId: string, level: string, message: string, source?: string) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] [${sessionId}] [${level}] [${source || 'System'}] ${message}`);
}

export function cleanupSessionLogs(sessionId: string) {
  // No-op in standalone mode
}

export function setupLogHandlers(sessionManager: any) {
  // No-op in standalone mode
}