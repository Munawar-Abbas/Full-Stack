import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductsService } from '../products/products.service';
import { CartItem } from './entities/cart-item.entity';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartItem)
    private readonly cartRepo: Repository<CartItem>,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(sessionId: string) {
    const rows = await this.cartRepo.find({
      where: { sessionId },
      relations: ['product'],
      order: { id: 'ASC' },
    });

    const items = rows
      .filter((row) => Boolean(row.product))
      .map((row) => ({
        productId: row.productId,
        qty: row.qty,
        product: row.product,
        subtotal: Number((row.product.price * row.qty).toFixed(2)),
      }));

    const total = Number(items.reduce((sum, i) => sum + i.subtotal, 0).toFixed(2));
    return { items, total };
  }

  async addItem(sessionId: string, productId: number, qty = 1) {
    await this.productsService.findOne(productId); // product exist karta hai ya nahi

    const existing = await this.cartRepo.findOne({ where: { sessionId, productId } });
    if (existing) {
      existing.qty += qty;
      await this.cartRepo.save(existing);
    } else {
      const item = this.cartRepo.create({ sessionId, productId, qty });
      await this.cartRepo.save(item);
    }
    return this.getCart(sessionId);
  }

  async updateQty(sessionId: string, productId: number, qty: number) {
    const item = await this.cartRepo.findOne({ where: { sessionId, productId } });
    if (!item) throw new NotFoundException('Item not in cart');
    if (qty <= 0) return this.removeItem(sessionId, productId);

    item.qty = qty;
    await this.cartRepo.save(item);
    return this.getCart(sessionId);
  }

  async removeItem(sessionId: string, productId: number) {
    await this.cartRepo.delete({ sessionId, productId });
    return this.getCart(sessionId);
  }

  async clear(sessionId: string) {
    await this.cartRepo.delete({ sessionId });
  }
}
