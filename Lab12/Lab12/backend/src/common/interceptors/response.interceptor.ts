import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

// 3b) INTERCEPTOR (response transform): har successful response ko ek jaisi shakal deta hai:
//     { success: true, statusCode, path, timestamp, data: <asal response> }
@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const http = context.switchToHttp();
    const req = http.getRequest();
    const res = http.getResponse();
    return next.handle().pipe(
      map((data) => ({
        success: true,
        statusCode: res.statusCode,
        path: req.url,
        timestamp: new Date().toISOString(),
        data,
      })),
    );
  }
}
