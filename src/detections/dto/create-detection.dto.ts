import {
  IsArray,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Min,
  Max,
  IsDate,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateDetectionDto {
  @IsString()
  @Length(1, 128)
  edgeId!: string;

  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true })
  bbox!: number[]; // [x1,y1,x2,y2] etc.

  @IsString()
  className!: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  trackId?: number;

  @Type(() => Number)
  @IsNumber()
  @Min(0)
  @Max(1)
  confidence!: number;

  @Type(() => Number)
  @IsNumber()
  width!: number;

  @Type(() => Number)
  @IsNumber()
  height!: number;

  // Accept ISO string and convert to Date; allow omission (service will default)
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  timestamp?: Date;
}
