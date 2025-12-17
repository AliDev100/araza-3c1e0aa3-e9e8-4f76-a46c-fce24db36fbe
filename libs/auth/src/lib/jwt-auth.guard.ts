import { Injectable, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from './public.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
	// Make reflector optional to avoid DI lifecycle issues in some setups
	constructor(private reflector?: Reflector) {
		super();
	}

	canActivate(context: ExecutionContext) {
		try {
			const isPublic = this.reflector
				? this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
					  context.getHandler(),
					  context.getClass(),
				  ])
				: false;
			if (isPublic) return true;
		} catch (err) {
			// ignore reflector errors and continue to auth
		}
		return (super.canActivate(context) as any) || false;
	}

	// Provide clearer Unauthorized behavior
	handleRequest(err: any, user: any, info: any) {
		if (err || !user) {
			throw err || new UnauthorizedException();
		}
		return user;
	}
}
