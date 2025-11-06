import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { EdgeRegistryService } from './edges/edge-registry.service';
import { CommandQueueService } from './commands/command-queue.service';
import { ConfigService } from './configs/config.service';
import { TelemetryService } from './telemetry/telemetry.service';

@WebSocketGateway({ namespace: 'edges', cors: { origin: '*' } })
export class EdgesGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly socketIndex = new Map<string, string>();

  constructor(
    private readonly registry: EdgeRegistryService,
    private readonly commands: CommandQueueService,
    private readonly configs: ConfigService,
    private readonly telemetry: TelemetryService,
  ) {}

  async handleConnection(client: Socket): Promise<void> {
    const edgeId = this.extractEdgeId(client);
    if (!edgeId) {
      client.disconnect(true);
      return;
    }
    this.registry.registerEdge(edgeId);
    this.registry.attachSocket(edgeId, client.id);
    this.socketIndex.set(client.id, edgeId);
    this.pushSync(edgeId, client);
  }

  async handleDisconnect(client: Socket): Promise<void> {
    this.socketIndex.delete(client.id);
    this.registry.detachSocket(client.id);
  }

  @SubscribeMessage('heartbeat')
  handleHeartbeat(@ConnectedSocket() client: Socket): void {
    const edgeId = this.socketIndex.get(client.id);
    if (edgeId) {
      this.registry.recordHeartbeat(edgeId);
    }
  }

  @SubscribeMessage('command_ack')
  handleCommandAck(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { id: string; status?: 'acknowledged' | 'failed'; result?: unknown },
  ): void {
    const edgeId = this.socketIndex.get(client.id);
    if (!edgeId || !payload?.id) {
      return;
    }
    const failed = payload.status === 'failed';
    this.commands.acknowledge(edgeId, payload.id, payload.result, failed);
  }

  @SubscribeMessage('telemetry')
  handleTelemetry(@ConnectedSocket() client: Socket, @MessageBody() payload: Record<string, unknown>): void {
    const edgeId = this.socketIndex.get(client.id);
    if (!edgeId || !payload) {
      return;
    }
    this.registry.recordHeartbeat(edgeId);
    this.telemetry.record(edgeId, payload);
  }

  @SubscribeMessage('request_config')
  handleConfigRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { currentVersion?: number },
  ): void {
    const edgeId = this.socketIndex.get(client.id);
    if (!edgeId) {
      return;
    }
    const snapshot = this.configs.getIfChanged(edgeId, payload?.currentVersion);
    if (snapshot) {
      client.emit('config', snapshot);
    }
  }

  private pushSync(edgeId: string, socket: Socket): void {
    const config = this.configs.get(edgeId);
    if (config) {
      socket.emit('config', config);
    }
    const commands = this.commands.pullPending(edgeId);
    commands.forEach((command) => {
      socket.emit('command', command);
    });
  }

  private extractEdgeId(client: Socket): string | undefined {
    const queryId = client.handshake.query['edgeId'];
    if (typeof queryId === 'string' && queryId.trim()) {
      return queryId;
    }
    const headerId = client.handshake.headers['x-edge-id'];
    if (typeof headerId === 'string' && headerId.trim()) {
      return headerId;
    }
    return undefined;
  }
}
