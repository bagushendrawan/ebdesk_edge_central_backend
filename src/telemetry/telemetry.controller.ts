import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Post,
} from '@nestjs/common';
import { TelemetryService } from './telemetry.service';
import { EdgeRegistryService } from '../edges/edge-registry.service';
import { TelemetryEvent } from './telemetry.service';

interface IngestDto {
  type: string;
  payload?: Record<string, unknown>;
  region_id?: string;
  region_label?: string;
  ts?: string;
  edge_id?: string;
}

@Controller()
export class TelemetryController {
  constructor(
    private readonly telemetry: TelemetryService,
    private readonly registry: EdgeRegistryService,
  ) {}

  @Post('ingest')
  ingest(
    @Body() body: IngestDto,
    @Headers('x-edge-id') headerEdgeId?: string,
  ): { status: string } {
    if (!body?.type) {
      throw new BadRequestException("Missing 'type' in payload");
    }
    const edgeId = headerEdgeId ?? (body['edge_id'] as string | undefined);
    const fallbackEdge = 'unknown-edge';
    const targetEdge = edgeId ?? fallbackEdge;
    this.registry.getOrCreate(targetEdge);
    this.registry.recordHeartbeat(targetEdge);
    this.telemetry.record(
      targetEdge,
      body as unknown as Record<string, unknown>,
    );
    return { status: 'ok' };
  }

  @Get('edges/:edgeId/events')
  listEvents(@Param('edgeId') edgeId: string): TelemetryEvent[] {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    return this.telemetry.list(edgeId);
  }
}
