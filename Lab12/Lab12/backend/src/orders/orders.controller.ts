import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { SessionId } from '../common/decorators/session-id.decorator';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  placeOrder(@SessionId() sessionId: string, @Body() body: CreateOrderDto) {
    return this.ordersService.placeOrder(sessionId, body);
  }

  // Customer apne orders dekhta hai
  @Get()
  findMine(@SessionId() sessionId: string) {
    return this.ordersService.findMine(sessionId);
  }

  // Admin saare orders dekhta hai (header x-api-key: bazaar-admin-123)
  @Get('all')
  @Roles('admin')
  findAll() {
    return this.ordersService.findAll();
  }
}
