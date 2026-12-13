import { Body, Controller, Get, Post } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  placeOrder(@Body() body: CreateOrderDto) {
    return this.ordersService.placeOrder(body);
  }

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }
}
