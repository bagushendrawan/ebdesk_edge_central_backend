import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DetectionEntity } from './entities/detection.entity';
import { DetectionsService } from './detections.service';
import { DetectionsController } from './detections.controller';

@Module({
  imports: [TypeOrmModule.forFeature([DetectionEntity])],
  controllers: [DetectionsController],
  providers: [DetectionsService],
  exports: [DetectionsService],
})
export class DetectionsModule {}
