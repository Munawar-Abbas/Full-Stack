import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

// Demo ke liye simple API keys (asal project mein JWT hota hai)
export const API_KEYS: Record<string, string> = {
  'bazaar-admin-123': 'admin',
  'bazaar-user-456': 'user',
};

// 2) GUARD: middleware ke baad, handler se pehle chalta hai.
//    Agar route par @Roles(...) laga ho to header `x-api-key` check karta hai.
//    Bina @Roles wale routes sab ke liye khule hain.
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true; // public route

    const req = context.switchToHttp().getRequest();
    const key = req.headers['x-api-key'];
    if (!key) throw new UnauthorizedException('API key missing (x-api-key header)');

    const role = API_KEYS[key as string];
    if (!role) throw new UnauthorizedException('Invalid API key');
    if (!required.includes(role)) throw new ForbiddenException('You do not have permission for this action');

    req.userRole = role;
    return true;
  }
}
