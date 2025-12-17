import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { RefreshToken } from '../entities/refresh-token.entity';
import { randomBytes } from 'crypto';


@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
    @InjectRepository(RefreshToken) private rtRepo: Repository<RefreshToken>
  ) {}

  async validateUser(email: string, pass: string) {
    try {
      console.log('AuthService.validateUser for', email);
      const user = await this.users.findByEmail(email);
      if (!user) {
        console.log('AuthService.validateUser: user not found', email);
        return null;
      }
      const ok = await bcrypt.compare(pass, user.passwordHash);
      if (!ok) {
        console.log('AuthService.validateUser: invalid password for', email);
        return null;
      }
      return user;
    } catch (err) {
      console.error('AuthService.validateUser error for', email, err);
      throw err;
    }
  }

  private signPayload(user: any) {
    const orgId = user.organization ? (user.organization.id || (user.organization as any).orgId) : (user.orgId || null);
    const payload = { sub: user.id, email: user.email, role: user.role, orgId };
    return this.jwt.sign(payload, { expiresIn: process.env.JWT_EXP || '1h' });
  }

  async createRefreshToken(user: any) {
    const tokenRaw = randomBytes(48).toString('hex');
    const tokenHash = await bcrypt.hash(tokenRaw, 10);
    const exp = new Date();
    const days = process.env.REFRESH_EXP_DAYS ? Number(process.env.REFRESH_EXP_DAYS) : 7;
    exp.setDate(exp.getDate() + days);
    const rt = this.rtRepo.create({ tokenHash, user, expiresAt: exp } as any);
    try {
      await this.rtRepo.save(rt);
    } catch (err) {
      console.error('AuthService.createRefreshToken error saving token', err);
      throw err;
    }
    // return a composed token including user id for validation: <userId>:<tokenRaw>
    return `${user.id}:${tokenRaw}`;
  }

  async revokeRefreshToken(rawToken: string) {
    const [userId, tokenPart] = (rawToken || '').split(':');
    if (!userId || !tokenPart) return false;
    const tokens = await this.rtRepo.find({ where: { user: { id: userId } }, relations: ['user'] });
    for (const t of tokens) {
      if (await bcrypt.compare(tokenPart, t.tokenHash)) {
        await this.rtRepo.remove(t);
        return true;
      }
    }
    return false;
  }

  async refresh(rawToken: string) {
    const [userId, tokenPart] = (rawToken || '').split(':');
    if (!userId || !tokenPart) throw new UnauthorizedException();
    const tokens = await this.rtRepo.find({ where: { user: { id: userId } }, relations: ['user'] });
    for (const t of tokens) {
      if (t.expiresAt && t.expiresAt < new Date()) continue;
      if (await bcrypt.compare(tokenPart, t.tokenHash)) {
        // rotate
        const user = t.user;
        await this.rtRepo.remove(t);
        const accessToken = this.signPayload(user);
        const refreshToken = await this.createRefreshToken(user);
        return { accessToken, refreshToken };
      }
    }
    throw new UnauthorizedException();
  }

  async login(user: any) {
    try {
      console.log('AuthService.login for', user?.email);
      const accessToken = this.signPayload(user);
      let refreshToken: string | null = null;
      try {
        refreshToken = await this.createRefreshToken(user);
      } catch (err) {
        // Log but don't fail login if refresh token storage fails
        console.error('AuthService.login: failed to create refresh token, proceeding with access token only', err);
      }
      return refreshToken ? { accessToken, refreshToken } : { accessToken };
    } catch (err) {
      console.error('AuthService.login error for', user?.email, err);
      throw err;
    }
  }
}
