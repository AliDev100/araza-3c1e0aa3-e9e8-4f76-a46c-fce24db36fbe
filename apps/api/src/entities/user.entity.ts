import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, OneToMany, CreateDateColumn } from 'typeorm';
import { Organization } from './organization.entity';
import { Task } from './task.entity';
import { Role } from '@secure-rbac/data';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  email!: string;

  @Column()
  passwordHash!: string;

  @Column({ type: 'varchar' })
  role!: Role;

  @ManyToOne(() => Organization, (org) => org.users, { nullable: false })
  organization!: Organization;

  @CreateDateColumn()
  createdAt!: Date;

  @OneToMany(() => Task, (t) => t.createdBy)
  tasks?: Task[];
}
