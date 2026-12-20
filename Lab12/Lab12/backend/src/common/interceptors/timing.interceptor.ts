import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

// 3a) INTERCEPTOR (pehle + baad): handler kitni der mein chala, measure karta hai
//     aur `X-Response-Time` header laga deta hai.
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Timing');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const start = Date.now();
    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        if (!res.headersSent) res.setHeader('X-Response-Time', `${ms}ms`);
        this.logger.debug(`${req.method} ${req.url} handler took ${ms}ms`);
      }),
    );
  }
}
