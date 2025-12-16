import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../entities/user.entity';
import { Organization } from '../entities/organization.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(@InjectRepository(User) private repo: Repository<User>) {}

  findByEmail(email: string) {
    return this.repo.findOne({ where: { email }, relations: ['organization'] });
  }

  findById(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['organization'] });
  }

  async create(email: string, password: string, role: string, org: Organization) {
    const hash = await bcrypt.hash(password, 10);
    const user = this.repo.create({ email, passwordHash: hash, role: role as any, organization: org });
    return this.repo.save(user);
  }
}
