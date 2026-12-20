import { IsInt, IsOptional, Min } from 'class-validator';

export class AddToCartDto {
  @IsInt({ message: 'productId must be an integer' })
  productId: number;

  @IsOptional()
  @IsInt({ message: 'qty must be an integer' })
  @Min(1, { message: 'qty must be at least 1' })
  qty?: number;
}
