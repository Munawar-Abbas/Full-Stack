import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { SessionId } from '../common/decorators/session-id.decorator';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@SessionId() sessionId: string) {
    return this.cartService.getCart(sessionId);
  }

  @Post()
  addItem(@SessionId() sessionId: string, @Body() body: AddToCartDto) {
    return this.cartService.addItem(sessionId, body.productId, body.qty ?? 1);
  }

  @Patch(':productId')
  updateQty(
    @SessionId() sessionId: string,
    @Param('productId', ParseIntPipe) productId: number,
    @Body() body: UpdateCartDto,
  ) {
    return this.cartService.updateQty(sessionId, productId, body.qty);
  }

  @Delete(':productId')
  removeItem(@SessionId() sessionId: string, @Param('productId', ParseIntPipe) productId: number) {
    return this.cartService.removeItem(sessionId, productId);
  }
}
