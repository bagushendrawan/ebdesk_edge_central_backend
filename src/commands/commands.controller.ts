import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
} from '@nestjs/common';
import { CommandQueueService } from './command-queue.service';
import { EdgeRegistryService } from '../edges/edge-registry.service';
import type { EdgeCommand } from '../common/types';

interface CreateCommandDto {
  type: string;
  payload?: unknown;
}

interface AcknowledgeCommandDto {
  status?: 'acknowledged' | 'failed';
  result?: unknown;
}

@Controller('edges/:edgeId/commands')
export class CommandsController {
  constructor(
    private readonly commands: CommandQueueService,
    private readonly registry: EdgeRegistryService,
  ) {}

  @Post()
  createCommand(
    @Param('edgeId') edgeId: string,
    @Body() dto: CreateCommandDto,
  ): EdgeCommand {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    if (!dto.type) {
      throw new BadRequestException('type is required');
    }
    this.registry.getOrCreate(edgeId);
    return this.commands.enqueue(edgeId, {
      type: dto.type,
      payload: dto.payload,
    });
  }

  @Get()
  listCommands(@Param('edgeId') edgeId: string): EdgeCommand[] {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    this.registry.getOrCreate(edgeId);
    return this.commands.getQueue(edgeId);
  }

  @Post(':commandId/ack')
  acknowledgeCommand(
    @Param('edgeId') edgeId: string,
    @Param('commandId') commandId: string,
    @Body() dto: AcknowledgeCommandDto,
  ): EdgeCommand | null {
    if (!edgeId || !commandId) {
      throw new BadRequestException('edgeId and commandId are required');
    }
    const failed = dto.status === 'failed';
    return this.commands.acknowledge(edgeId, commandId, dto.result, failed);
  }
}
