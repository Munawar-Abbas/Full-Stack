import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Product } from '../../products/entities/product.entity';

// Lab 12: ek customer (sessionId) ke cart mein ek product sirf ek baar (qty se count hota hai)
@Entity('cart_items')
@Unique(['sessionId', 'productId'])
export class CartItem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 64, default: 'guest' })
  sessionId: string;

  @Column()
  productId: number;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column({ type: 'int', default: 1 })
  qty: number;
}
