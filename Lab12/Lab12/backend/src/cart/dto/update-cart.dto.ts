import { IsInt, Min } from 'class-validator';

export class UpdateCartDto {
  // 0 ya kam = item remove (service handle karti hai)
  @IsInt({ message: 'qty must be an integer' })
  @Min(0, { message: 'qty cannot be negative' })
  qty: number;
}
