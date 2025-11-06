import { Injectable } from '@nestjs/common';

export interface TelemetryEvent {
  edgeId: string;
  ts: string;
  type: string;
  payload: unknown;
  raw: Record<string, unknown>;
}

const MAX_EVENTS_PER_EDGE = 200;

@Injectable()
export class TelemetryService {
  private readonly events = new Map<string, TelemetryEvent[]>();

  record(edgeId: string, rawEvent: Record<string, unknown>): TelemetryEvent {
    const entry: TelemetryEvent = {
      edgeId,
      ts: (rawEvent['ts'] as string) ?? new Date().toISOString(),
      type: (rawEvent['type'] as string) ?? 'unknown',
      payload: rawEvent['payload'] ?? null,
      raw: rawEvent,
    };
    const list = this.events.get(edgeId) ?? [];
    list.push(entry);
    if (list.length > MAX_EVENTS_PER_EDGE) {
      list.splice(0, list.length - MAX_EVENTS_PER_EDGE);
    }
    this.events.set(edgeId, list);
    return entry;
  }

  list(edgeId: string): TelemetryEvent[] {
    return [...(this.events.get(edgeId) ?? [])];
  }
}
