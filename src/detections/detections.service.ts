import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { CreateDetectionDto } from './dto/create-detection.dto';
import { DetectionEntity } from './entities/detection.entity';
import { QueryDetectionsDto } from './dto/query-detections.dto';

@Injectable()
export class DetectionsService {
  constructor(
    @InjectRepository(DetectionEntity)
    private readonly repo: Repository<DetectionEntity>,
  ) {}

  async create(dto: CreateDetectionDto) {
    const entity = this.repo.create({
      ...dto,
      // if client didn’t send timestamp, default to “now” here (UTC)
      timestamp: dto.timestamp ?? new Date(),
    });
    return this.repo.save(entity);
  }

  async findAll(query: QueryDetectionsDto) {
    const qb = this.repo
      .createQueryBuilder('d')
      .select([
        'd.id',
        'd.edgeId',
        'd.bbox',
        'd.className',
        'd.trackId',
        'd.timestamp',
        'd.width',
        'd.height',
      ]);

    if (query.edgeId) {
      qb.andWhere('d.edgeId = :edgeId', { edgeId: query.edgeId });
    }
    if (query.className) {
      qb.andWhere('d.className = :className', { className: query.className });
    }
    if (query.from) {
      qb.andWhere('d.timestamp >= :from', { from: new Date(query.from) });
    }
    if (query.to) {
      qb.andWhere('d.timestamp <= :to', { to: new Date(query.to) });
    }

    qb.orderBy('d.timestamp', 'DESC').limit(100000); // cap response size

    return qb.getMany();
  }
}
