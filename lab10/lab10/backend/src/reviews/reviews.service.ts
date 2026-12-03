import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateReviewDto } from './dto/create-review.dto';
import { Review } from './entities/review.entity';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewsRepo: Repository<Review>,
  ) {}

  findAll() {
    return this.reviewsRepo.find({ order: { id: 'DESC' } }); // newest sab se upar
  }

  create(body: CreateReviewDto) {
    const review = this.reviewsRepo.create({
      name: body.name,
      rating: body.rating ?? 5,
      text: body.text,
    });
    return this.reviewsRepo.save(review);
  }
}
