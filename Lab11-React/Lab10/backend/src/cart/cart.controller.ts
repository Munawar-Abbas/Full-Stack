import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart() {
    return this.cartService.getCart();
  }

  @Post()
  addItem(@Body() body: AddToCartDto) {
    return this.cartService.addItem(body.productId, body.qty ?? 1);
  }

  @Patch(':productId')
  updateQty(@Param('productId', ParseIntPipe) productId: number, @Body() body: UpdateCartDto) {
    return this.cartService.updateQty(productId, body.qty);
  }

  @Delete(':productId')
  removeItem(@Param('productId', ParseIntPipe) productId: number) {
    return this.cartService.removeItem(productId);
  }
}
