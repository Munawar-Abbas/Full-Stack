import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { CartItem } from '../cart/entities/cart-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderItem } from './entities/order-item.entity';
import { Order } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly ordersRepo: Repository<Order>,
    private readonly cartService: CartService,
    private readonly dataSource: DataSource,
  ) {}

  async placeOrder(sessionId: string, body: CreateOrderDto) {
    const { name, phone, address, payment } = body;

    const cart = await this.cartService.getCart(sessionId);
    if (cart.items.length === 0) throw new BadRequestException('Cart is empty');

    return this.dataSource.transaction(async (manager) => {
      const order = manager.create(Order, {
        sessionId,
        name,
        phone,
        address,
        payment: payment || 'Cash on delivery',
        total: cart.total,
        items: cart.items.map((item) =>
          manager.create(OrderItem, {
            productId: item.productId,
            productName: item.product.name,
            price: item.product.price,
            qty: item.qty,
            subtotal: item.subtotal,
          }),
        ),
      });

      const savedOrder = await manager.save(Order, order);
      await manager.delete(CartItem, { sessionId }); // order ke baad sirf is customer ka cart khali
      return savedOrder;
    });
  }

  // Customer ke apne orders (newest pehle)
  findMine(sessionId: string) {
    return this.ordersRepo.find({ where: { sessionId }, order: { id: 'DESC' } });
  }

  // Admin: saare customers ke orders
  findAll() {
    return this.ordersRepo.find({ order: { id: 'DESC' } });
  }
}
