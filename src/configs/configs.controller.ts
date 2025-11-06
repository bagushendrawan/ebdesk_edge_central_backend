import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Put,
  Query,
  Res,
} from '@nestjs/common';
import type { Response as ResponseExpress } from 'express';
import { ConfigService } from './config.service';
import type { EdgeConfigSnapshot } from '../common/types';
import { EdgeRegistryService } from '../edges/edge-registry.service';

interface UpdateConfigDto {
  payload: unknown;
  version?: number;
}

@Controller('edges/:edgeId/config')
export class ConfigsController {
  constructor(
    private readonly configs: ConfigService,
    private readonly registry: EdgeRegistryService,
  ) {}

  @Get()
  getConfig(
    @Param('edgeId') edgeId: string,
    @Query('currentVersion') currentVersion: string,
    @Res() res: ResponseExpress,
  ) {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }

    const parsed =
      currentVersion != 'None' ? Number(currentVersion) : undefined;
    const snapshot = this.configs.getIfChanged(
      edgeId,
      Number.isNaN(parsed) ? undefined : parsed,
    );

    if (!snapshot) {
      res.status(204).send();
      return;
    }
    res.json(snapshot);
  }

  @Put()
  @HttpCode(200)
  updateConfig(
    @Param('edgeId') edgeId: string,
    @Body() dto: UpdateConfigDto,
  ): EdgeConfigSnapshot {
    if (!edgeId) {
      throw new BadRequestException('edgeId is required');
    }
    if (!dto || dto.payload === undefined) {
      throw new BadRequestException('payload is required');
    }
    this.registry.getOrCreate(edgeId);
    return this.configs.update(edgeId, {
      payload: dto.payload,
      version: dto.version,
    });
  }
}
