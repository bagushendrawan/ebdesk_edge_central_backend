import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'region_counts' })
export class RegionCountEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ name: 'region_id', type: 'text' })
  regionId!: string;

  @Column({ name: 'region_logic', type: 'text' })
  regionLogic!: string; // e.g. region_counting, line_counting, region_occupancy

  @Column({ name: 'edge_id', type: 'text' })
  edgeId!: string;

  @Column({ name: 'class', type: 'text', nullable: true })
  className!: string | null;

  @Column({ name: 'type', type: 'text', nullable: true })
  type!: 'IN' | 'OUT' | null;

  @Column({ name: 'count', type: 'int' })
  count!: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
