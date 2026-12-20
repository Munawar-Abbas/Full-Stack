import { SetMetadata } from '@nestjs/common';

export const ROLES_KEY = 'roles';
// Use: @Roles('admin')  -> sirf admin is route ko chala sakta hai
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
