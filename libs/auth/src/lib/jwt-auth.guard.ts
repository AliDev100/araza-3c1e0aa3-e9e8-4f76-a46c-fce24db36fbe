import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  /**
   * Decide whether the request should be authenticated
   */
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const request = context.switchToHttp().getRequest();

    // Debug log (safe to remove later)
    console.log(
      '[JwtAuthGuard]',
      request?.method,
      request?.url,
      'isPublic =',
      isPublic === true,
    );

    // ✅ PUBLIC ROUTE → bypass JWT completely
    if (isPublic) {
      return true;
    }

    // 🔐 Protected route → execute Passport JWT strategy
    return super.canActivate(context) as Promise<boolean>;
  }

  /**
   * Called only when Passport JWT strategy runs
   */
  handleRequest(err: any, user: any) {
    if (err || !user) {
      throw err || new UnauthorizedException('Unauthorized');
    }
    return user;
  }
}
