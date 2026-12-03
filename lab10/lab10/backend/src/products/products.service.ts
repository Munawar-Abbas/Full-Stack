import { Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateProductDto } from './dto/create-product.dto';
import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService implements OnModuleInit {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepo: Repository<Product>,
  ) {}

  async onModuleInit() {
    const count = await this.productsRepo.count();
    if (count === 0) {
      await this.productsRepo.save([
        { name: 'Backpack', price: 35, emoji: '🎒', img: '', desc: 'Strong everyday backpack' },
        { name: 'Headphones', price: 49.5, emoji: '🎧', img: '', desc: 'Wireless headphones' },
        { name: 'Coffee Mug', price: 8, emoji: '☕', img: '', desc: 'Ceramic mug' },
      ]);
    }
  }

  findAll() {
    return this.productsRepo.find({ order: { id: 'ASC' } });
  }

  async findOne(id: number) {
    const product = await this.productsRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  create(body: CreateProductDto) {
    const product = this.productsRepo.create({
      name: body.name,
      price: Number(body.price),
      emoji: body.emoji || '📦',
      img: body.img || '',
      desc: body.desc || '',
    });
    return this.productsRepo.save(product);
  }
}
