// central/edge-ai/src/regions/regions.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RegionCountEntity } from './entities/region-count.entity';
import { RegionCountsService } from './regions.service';
import { RegionsController } from './regions.controller';

@Module({
  imports: [TypeOrmModule.forFeature([RegionCountEntity])],
  providers: [RegionCountsService],
  controllers: [RegionsController],
  exports: [RegionCountsService],
})
export class RegionsModule {}
