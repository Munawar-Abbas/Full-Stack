import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { NextFunction, Request, Response } from 'express';

// 1) MIDDLEWARE: sab se pehle chalta hai. Har incoming request ko log karta hai
//    aur response ke baad status code + time print karta hai.
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: Request, res: Response, next: NextFunction) {
    const start = Date.now();
    this.logger.log(`--> ${req.method} ${req.originalUrl}`);
    res.on('finish', () => {
      this.logger.log(`<-- ${req.method} ${req.originalUrl} ${res.statusCode} (${Date.now() - start}ms)`);
    });
    next();
  }
}
