export interface EdgeMetadata {
  edgeId: string;
  name?: string;
  info?: Record<string, unknown>;
}

export interface EdgeConfigSnapshot {
  version: number;
  payload: unknown;
}

export interface EdgeCommand {
  id: string;
  type: string;
  payload?: unknown;
  status: 'queued' | 'sent' | 'acknowledged' | 'failed';
  createdAt: string;
  updatedAt: string;
  result?: unknown;
}

export interface EdgeState {
  edgeId: string;
  connected: boolean;
  socketId?: string;
  name?: string;
  metadata?: Record<string, unknown>;
  lastSeen?: string;
  config?: EdgeConfigSnapshot;
  pendingCommands: EdgeCommand[];
}
