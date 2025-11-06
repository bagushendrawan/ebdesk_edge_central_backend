import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EdgeCommand } from '../common/types';
import { EdgeRegistryService } from '../edges/edge-registry.service';

export interface CreateCommandInput {
  type: string;
  payload?: unknown;
}

@Injectable()
export class CommandQueueService {
  constructor(private readonly edges: EdgeRegistryService) {}

  enqueue(edgeId: string, input: CreateCommandInput): EdgeCommand {
    const now = new Date().toISOString();
    const command: EdgeCommand = {
      id: randomUUID(),
      type: input.type,
      payload: input.payload ?? null,
      status: 'queued',
      createdAt: now,
      updatedAt: now,
    };
    const edge = this.edges.getOrCreate(edgeId);
    edge.pendingCommands.push(command);
    return command;
  }

  getQueue(edgeId: string): EdgeCommand[] {
    return [...this.edges.getOrCreate(edgeId).pendingCommands];
  }

  pullPending(edgeId: string): EdgeCommand[] {
    const edge = this.edges.getOrCreate(edgeId);
    const pending = edge.pendingCommands.filter(
      (cmd) => cmd.status === 'queued',
    );
    const now = new Date().toISOString();
    pending.forEach((cmd) => {
      cmd.status = 'sent';
      cmd.updatedAt = now;
    });
    return pending.map((cmd) => ({ ...cmd }));
  }

  acknowledge(
    edgeId: string,
    commandId: string,
    payload?: unknown,
    failed = false,
  ): EdgeCommand | null {
    const edge = this.edges.getOrCreate(edgeId);
    const cmd = edge.pendingCommands.find((item) => item.id === commandId);
    if (!cmd) {
      return null;
    }
    cmd.status = failed ? 'failed' : 'acknowledged';
    cmd.updatedAt = new Date().toISOString();
    if (payload) {
      cmd.result = payload;
    }
    return cmd;
  }
}
