import { Injectable } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';

@Injectable()
export class ReviewsService {
  private reviews: any[] = [];
  private nextId = 1;

  findAll() {
    return this.reviews;
  }

  create(body: CreateReviewDto) {
    const review = {
      id: this.nextId++,
      name: body.name,
      rating: body.rating ?? 5,
      text: body.text,
    };
    this.reviews.unshift(review); // newest sab se upar
    return review;
  }
}
