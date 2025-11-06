import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import { CreateDetectionDto } from './dto/create-detection.dto';
import { DetectionsService } from './detections.service';
import { QueryDetectionsDto } from './dto/query-detections.dto';

@Controller('detections')
export class DetectionsController {
  constructor(private readonly detectionsService: DetectionsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateDetectionDto) {
    const detection = await this.detectionsService.create(dto);
    return { id: detection.id };
  }

  @Get()
  async list(@Query() query: QueryDetectionsDto) {
    return this.detectionsService.findAll(query);
  }
}
