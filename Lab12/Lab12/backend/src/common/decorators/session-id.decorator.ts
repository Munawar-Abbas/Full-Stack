import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';

// Lab 12: frontend har request mein header `x-session-id` bhejta hai (browser mein ek baar bani random id).
// Is se har customer ka apna cart aur apne orders hote hain (login ke bagair).
// Header na ho (jaise curl/Postman) to 'guest' use hota hai.
export const SessionId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const raw = ctx.switchToHttp().getRequest().headers['x-session-id'];
  const id = String(Array.isArray(raw) ? raw[0] : raw ?? '').trim();
  if (!id) return 'guest';
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) {
    throw new BadRequestException('Invalid x-session-id header (8-64 letters, digits, - or _)');
  }
  return id;
});
