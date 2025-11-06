import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { EdgeRegistryService } from './edge-registry.service';
import { ConfigService } from '../configs/config.service';
import { CommandQueueService } from '../commands/command-queue.service';
import type { EdgeState } from '../common/types';

interface RegisterEdgeDto {
  edgeId: string;
  name?: string;
  metadata?: Record<string, unknown>;
}

interface HeartbeatDto {
  edgeId?: string;
}

interface PollRequestDto {
  currentConfigVersion?: number | string;
}

@Controller('edges')
export class EdgesController {
  constructor(
    private readonly registry: EdgeRegistryService,
    private readonly configs: ConfigService,
    private readonly commands: CommandQueueService,
  ) {}

  @Post('register')
  registerEdge(@Body() dto: RegisterEdgeDto): EdgeState {
    if (!dto.edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    return this.registry.registerEdge(dto.edgeId, dto.name, dto.metadata);
  }

  @Post(':edgeId/heartbeat')
  heartbeat(
    @Param('edgeId') edgeId: string,
    @Body() dto: HeartbeatDto,
  ): EdgeState {
    const effectiveId = dto.edgeId ?? edgeId;
    if (!effectiveId) {
      throw new BadRequestException('edgeId is required');
    }
    return this.registry.recordHeartbeat(effectiveId);
  }

  @Post(':edgeId/poll')
  poll(
    @Param('edgeId') edgeId: string,
    @Query() query: PollRequestDto,
  ): Record<string, unknown> {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    this.registry.recordHeartbeat(edgeId);
    const commands = this.commands.pullPending(edgeId);
    const parsedVersion =
      query.currentConfigVersion != 'None'
        ? Number(query.currentConfigVersion)
        : undefined;

    const config = this.configs.getIfChanged(
      edgeId,
      parsedVersion !== undefined && !Number.isNaN(parsedVersion)
        ? parsedVersion
        : undefined,
    );

    return {
      edgeId,
      commands,
      config,
    };
  }

  @Get()
  listEdges(): EdgeState[] {
    return this.registry.listEdges();
  }

  @Get(':edgeId')
  getEdge(@Param('edgeId') edgeId: string): EdgeState {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    return this.registry.getEdge(edgeId);
  }
}
