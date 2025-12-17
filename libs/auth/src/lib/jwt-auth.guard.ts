import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	constructor(private reflector: Reflector) {
		super();
	}

	canActivate(context: ExecutionContext) {
		const handler = context.getHandler();
		const clazz = context.getClass();
		const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
			handler,
			clazz,
		]);
		try {
			const req = context.switchToHttp().getRequest();
			console.log('[JwtAuthGuard] canActivate:', 'handler=', handler?.name || '<anon>', 'class=', clazz?.name || '<anon>', 'isPublic=', isPublic, 'path=', req?.url || req?.originalUrl);
		} catch (e) {
			console.log('[JwtAuthGuard] canActivate metadata check', { handler: handler?.name, class: clazz?.name, isPublic });
		}
		if (isPublic) return true;
		return super.canActivate(context) as any;
	}

	handleRequest(err: any, user: any, info: any) {
		if (err || !user) {
			throw err || new UnauthorizedException();
		}
		return user;
	}
}
