import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';
import { columnNumericTransformer } from '../../common/transformers/numeric.transformer';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({
    type: 'decimal',
    precision: 10,
    scale: 2,
    transformer: columnNumericTransformer,
  })
  price: number;

  @Column({ type: 'varchar', length: 32, default: '📦' })
  emoji: string;

  @Column({ type: 'text', default: '' })
  img: string;

  @Column({ type: 'text', default: '' })
  desc: string;

  @CreateDateColumn()
  createdAt: Date;
}
