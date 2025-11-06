import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('detections')
export class DetectionEntity {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 64 })
  edgeId!: string;

  // MySQL 5.7+/8.0: use JSON; else fallback to 'simple-json'
  @Column({ type: 'json' })
  bbox!: number[];

  @Column({ type: 'varchar', length: 64 })
  className!: string;

  @Column({ type: 'int', nullable: true })
  trackId?: number;

  @Column({ type: 'float' })
  confidence!: number;

  @Column({ type: 'float' })
  width!: number;

  @Column({ type: 'float' })
  height!: number;

  // ✅ Fixes your previous errors; stores UTC “now” if not provided
  @Column({
    type: 'datetime',
    precision: 6,
    default: () => 'CURRENT_TIMESTAMP(6)',
  })
  timestamp!: Date;
}
