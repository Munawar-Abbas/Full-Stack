import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

// 5) EXCEPTION FILTER: kahin bhi error aaye (validation, 404, 401, ya unexpected crash),
//    sab ka response ek jaisa banata hai:
//    { success: false, statusCode, message, path, timestamp }
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exception');

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const req = ctx.getRequest();
    const res = ctx.getResponse();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body: any = exception.getResponse();
      message = typeof body === 'string' ? body : body.message ?? exception.message;
    } else {
      this.logger.error((exception as Error)?.stack || String(exception));
    }

    res.status(status).json({
      success: false,
      statusCode: status,
      message, // string ya (validation ke liye) array of strings
      path: req.url,
      timestamp: new Date().toISOString(),
    });
  }
}
