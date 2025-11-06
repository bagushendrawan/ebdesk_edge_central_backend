import { Injectable, NotFoundException } from '@nestjs/common';
import { EdgeConfigSnapshot, EdgeState } from '../common/types';

@Injectable()
export class EdgeRegistryService {
  private readonly edges = new Map<string, EdgeState>();

  registerEdge(
    edgeId: string,
    name?: string,
    metadata?: Record<string, unknown>,
  ): EdgeState {
    const edge = this.getOrCreate(edgeId);
    if (name) {
      edge.name = name;
    }
    if (metadata) {
      edge.metadata = metadata;
    }
    edge.lastSeen = new Date().toISOString();
    return edge;
  }

  recordHeartbeat(edgeId: string): EdgeState {
    const edge = this.getOrCreate(edgeId);
    edge.lastSeen = new Date().toISOString();
    return edge;
  }

  attachSocket(edgeId: string, socketId: string): EdgeState {
    const edge = this.getOrCreate(edgeId);
    edge.connected = true;
    edge.socketId = socketId;
    edge.lastSeen = new Date().toISOString();
    return edge;
  }

  detachSocket(socketId: string): EdgeState | null {
    for (const edge of this.edges.values()) {
      if (edge.socketId === socketId) {
        edge.connected = false;
        delete edge.socketId;
        edge.lastSeen = new Date().toISOString();
        return edge;
      }
    }
    return null;
  }

  setConfig(edgeId: string, payload: unknown): EdgeConfigSnapshot {
    const edge = this.getOrCreate(edgeId);
    const nextVersion = (edge.config?.version ?? 0) + 1;
    const snapshot: EdgeConfigSnapshot = {
      version: nextVersion,
      payload,
    };
    edge.config = snapshot;
    return snapshot;
  }

  setConfigWithVersion(
    edgeId: string,
    version: number,
    payload: unknown,
  ): EdgeConfigSnapshot {
    const edge = this.getOrCreate(edgeId);
    const snapshot: EdgeConfigSnapshot = { version, payload };
    edge.config = snapshot;
    return snapshot;
  }

  getConfig(edgeId: string): EdgeConfigSnapshot | undefined {
    return this.getOrCreate(edgeId).config;
  }

  listEdges(): EdgeState[] {
    return Array.from(this.edges.values()).map((edge) => ({
      ...edge,
      pendingCommands: [...edge.pendingCommands],
      config: edge.config ? { ...edge.config } : undefined,
      metadata: edge.metadata ? { ...edge.metadata } : undefined,
    }));
  }

  getEdge(edgeId: string): EdgeState {
    const edge = this.edges.get(edgeId);
    if (!edge) {
      throw new NotFoundException(`Edge ${edgeId} not registered`);
    }
    return edge;
  }

  getOrCreate(edgeId: string): EdgeState {
    let edge = this.edges.get(edgeId);
    if (!edge) {
      edge = {
        edgeId,
        connected: false,
        pendingCommands: [],
      };
      this.edges.set(edgeId, edge);
    }

    return edge;
  }
}
