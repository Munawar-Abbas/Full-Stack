import { IsIn, IsNotEmpty, IsOptional, IsString, Matches } from 'class-validator';

export class CreateOrderDto {
  @IsString() @IsNotEmpty({ message: 'name is required' })
  name: string;

  @IsString()
  @IsNotEmpty({ message: 'phone is required' })
  @Matches(/^[0-9+\-\s]{7,15}$/, { message: 'phone must be 7-15 digits (numbers, +, - allowed)' })
  phone: string;

  @IsString() @IsNotEmpty({ message: 'address is required' })
  address: string;

  @IsOptional()
  @IsIn(['Cash on delivery', 'Credit / debit card', 'Bank transfer'], { message: 'invalid payment method' })
  payment?: string;
}
