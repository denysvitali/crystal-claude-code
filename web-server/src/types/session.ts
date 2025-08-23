export interface CreateSessionRequest {
  prompts: string[];
  projectId?: string;
  useTemplate?: boolean;
  targetBranch?: string;
}

export interface SessionInput {
  input: string;
  images?: Array<{
    data: string;
    mimeType: string;
  }>;
}

export interface Session {
  id: string;
  name: string;
  status: string;
  projectId: string;
  createdAt: string;
  worktreePath: string;
  initialPrompt: string;
}

export interface SessionUpdate {
  status?: string;
  name?: string;
}

export interface SessionOutput {
  id: string;
  sessionId: string;
  type: string;
  content: string;
  timestamp: string;
}

export interface GitStatus {
  staged: string[];
  modified: string[];
  untracked: string[];
  deleted: string[];
}