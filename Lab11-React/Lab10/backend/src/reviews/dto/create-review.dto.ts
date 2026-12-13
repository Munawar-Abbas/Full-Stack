import { IsInt, IsNotEmpty, IsOptional, IsString, Max, Min } from 'class-validator';

export class CreateReviewDto {
  @IsString() @IsNotEmpty({ message: 'name is required' })
  name: string;

  @IsString() @IsNotEmpty({ message: 'review text is required' })
  text: string;

  @IsOptional()
  @IsInt({ message: 'rating must be an integer' })
  @Min(1, { message: 'rating must be between 1 and 5' })
  @Max(5, { message: 'rating must be between 1 and 5' })
  rating?: number;
}
