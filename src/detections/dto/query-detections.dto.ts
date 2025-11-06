import { IsDateString, IsOptional, IsString, Length } from 'class-validator';

export class QueryDetectionsDto {
  @IsOptional()
  @IsString()
  @Length(1, 64)
  edgeId?: string;

  @IsOptional()
  @IsString()
  @Length(1, 64)
  className?: string;

  @IsOptional()
  @IsDateString()
  from?: string;

  @IsOptional()
  @IsDateString()
  to?: string;
}
