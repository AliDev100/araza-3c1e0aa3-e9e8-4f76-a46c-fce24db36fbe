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
    const user = await this.users.findByEmail(email);
    if (!user) return null;
    const ok = await bcrypt.compare(pass, user.passwordHash);
    if (!ok) return null;
    return user;
  }

  private signPayload(user: any) {
    const payload = { sub: user.id, email: user.email, role: user.role, orgId: user.organization.id };
    return this.jwt.sign(payload, { expiresIn: process.env.JWT_EXP || '1h' });
  }

  async createRefreshToken(user: any) {
    const tokenRaw = randomBytes(48).toString('hex');
    const tokenHash = await bcrypt.hash(tokenRaw, 10);
    const exp = new Date();
    const days = process.env.REFRESH_EXP_DAYS ? Number(process.env.REFRESH_EXP_DAYS) : 7;
    exp.setDate(exp.getDate() + days);
    const rt = this.rtRepo.create({ tokenHash, user, expiresAt: exp } as any);
    await this.rtRepo.save(rt);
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
    const accessToken = this.signPayload(user);
    const refreshToken = await this.createRefreshToken(user);
    return { accessToken, refreshToken };
  }
}
