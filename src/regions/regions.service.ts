import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegionCountEntity } from './entities/region-count.entity';
import { CountDeltaEvent, OccupancyEvent } from './types/regions-events';

@Injectable()
export class RegionCountsService {
  constructor(
    @InjectRepository(RegionCountEntity)
    private readonly repo: Repository<RegionCountEntity>,
  ) {}

  async saveInOut(event: CountDeltaEvent, edgeId: string) {
    const rows: RegionCountEntity[] = [];
    const totals = event.payload.totals;
    const classwise = event.payload.classwise ?? {};

    // overall IN/OUT entries (class null)
    rows.push(
      this.repo.create({
        regionId: event.region_id,
        regionLogic: event.region_logic,
        edgeId,
        className: null,
        type: 'IN',
        count: totals.IN ?? 0,
      }),
      this.repo.create({
        regionId: event.region_id,
        regionLogic: event.region_logic,
        edgeId,
        className: null,
        type: 'OUT',
        count: totals.OUT ?? 0,
      }),
    );

    // per-class entries
    for (const [className, counts] of Object.entries(classwise)) {
      rows.push(
        this.repo.create({
          regionId: event.region_id,
          regionLogic: event.region_logic,
          edgeId,
          className,
          type: 'IN',
          count: counts.IN ?? 0,
        }),
        this.repo.create({
          regionId: event.region_id,
          regionLogic: event.region_logic,
          edgeId,
          className,
          type: 'OUT',
          count: counts.OUT ?? 0,
        }),
      );
    }

    await this.repo.save(rows);
  }

  async saveOccupancy(event: OccupancyEvent, edgeId: string) {
    const rows: RegionCountEntity[] = [];

    rows.push(
      this.repo.create({
        regionId: event.region_id,
        regionLogic: event.region_logic,
        edgeId,
        className: null,
        type: null,
        count: event.payload.total ?? 0,
      }),
    );

    for (const [className, value] of Object.entries(
      event.payload.classwise ?? {},
    )) {
      rows.push(
        this.repo.create({
          regionId: event.region_id,
          regionLogic: event.region_logic,
          edgeId,
          className,
          type: null,
          count: value ?? 0,
        }),
      );
    }

    await this.repo.save(rows);
  }
}
