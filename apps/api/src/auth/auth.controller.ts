import { Body, Controller, Post, UnauthorizedException } from '@nestjs/common';
import { Public } from '@secure-rbac/auth';
import { AuthService } from './auth.service';
import { LoginDto } from '@secure-rbac/data';

class RefreshDto {
  refreshToken!: string;
}

@Public()
@Controller('auth')
export class AuthController {
  constructor(private auth: AuthService) {}

  @Post('login')
  @Public()
  async login(@Body() dto: LoginDto) {
    console.log('AuthController.login request for', dto?.email);
    try {
      const user = await this.auth.validateUser(dto.email, dto.password);
      if (!user) {
        console.log('AuthController.login: invalid credentials for', dto?.email);
        throw new UnauthorizedException('Invalid credentials');
      }
      const result = await this.auth.login(user);
      console.log('AuthController.login: success for', dto?.email);
      return result;
    } catch (err) {
      console.error('AuthController.login error for', dto?.email, err);
      if (err instanceof UnauthorizedException) throw err;
      throw new UnauthorizedException('Invalid credentials');
    }
  }

  @Post('signup')
  @Public()
  async signup(@Body() dto: LoginDto) {
    // public signup: creates a Viewer account
    const existing = await this.auth.users.findByEmail(dto.email).catch(() => null);
    if (existing) throw new UnauthorizedException('Email already registered');
    const user = await this.auth.users.createViewer(dto.email, dto.password);
    return { success: true, user: { id: user.id, email: user.email, role: user.role } };
  }

  @Post('refresh')
  @Public()
  async refresh(@Body() body: RefreshDto) {
    return this.auth.refresh(body.refreshToken);
  }

  @Post('logout')
  @Public()
  async logout(@Body() body: RefreshDto) {
    await this.auth.revokeRefreshToken(body.refreshToken);
    return { success: true };
  }
}
