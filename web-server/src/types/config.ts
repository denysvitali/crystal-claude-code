export interface Config {
  anthropicApiKey?: string;
  verboseLogging?: boolean;
  additionalSystemPrompt?: string;
  customClaudePath?: string;
  notifications?: {
    enabled?: boolean;
    sound?: boolean;
    statusChanges?: boolean;
    waiting?: boolean;
    completion?: boolean;
    errors?: boolean;
  };
}

export interface AppConfig extends Config {
  activeProject?: {
    id: string;
    name: string;
    path: string;
  };
}