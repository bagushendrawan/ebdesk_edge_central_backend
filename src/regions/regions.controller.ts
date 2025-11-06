// central/edge-ai/src/regions/regions.controller.ts
import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { RegionCountsService } from './regions.service';
import { CountDeltaEvent, OccupancyEvent } from './types/regions-events';

@Controller('regions')
export class RegionsController {
  constructor(private readonly regionsService: RegionCountsService) {}

  @Post('count-delta')
  @HttpCode(HttpStatus.ACCEPTED)
  async handleCountDelta(@Body() body: CountDeltaEvent & { edgeId?: string }) {
    const edgeId = body.edgeId ?? 'unknown';
    await this.regionsService.saveInOut(body, edgeId);
    return { status: 'ok' };
  }

  @Post('occupancy')
  @HttpCode(HttpStatus.ACCEPTED)
  async handleOccupancy(@Body() body: OccupancyEvent & { edgeId?: string }) {
    const edgeId = body.edgeId ?? 'unknown';
    await this.regionsService.saveOccupancy(body, edgeId);
    return { status: 'ok' };
  }
}
