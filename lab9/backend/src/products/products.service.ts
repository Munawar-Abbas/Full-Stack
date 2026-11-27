import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';

@Injectable()
export class ProductsService {
  private products: any[] = [
    { id: 1, name: 'Backpack', price: 35, emoji: '🎒', img: '', desc: 'Strong everyday backpack' },
    { id: 2, name: 'Headphones', price: 49.5, emoji: '🎧', img: '', desc: 'Wireless headphones' },
    { id: 3, name: 'Coffee Mug', price: 8, emoji: '☕', img: '', desc: 'Ceramic mug' },
  ];
  private nextId = 4;

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    const product = this.products.find((p) => p.id === id);
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  create(body: CreateProductDto) {
    // validation ValidationPipe + DTO kar chuka hai
    const product = {
      id: this.nextId++,
      name: body.name,
      price: Number(body.price),
      emoji: body.emoji || '📦',
      img: body.img || '',
      desc: body.desc || '',
    };
    this.products.push(product);
    return product;
  }
}
