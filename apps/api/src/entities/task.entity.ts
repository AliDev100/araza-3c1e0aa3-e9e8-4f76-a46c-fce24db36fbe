import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Organization } from './organization.entity';
import { User } from './user.entity';
import { TaskCategory, TaskStatus } from '@secure-rbac/data';

@Entity()
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  title!: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'varchar' })
  category!: TaskCategory;

  @Column({ type: 'varchar' })
  status!: TaskStatus;

  @Column({ type: 'int', default: 0 })
  orderIndex!: number;

  @ManyToOne(() => Organization, (o) => o.tasks, { nullable: false })
  organization!: Organization;

  @ManyToOne(() => User, (u) => u.tasks, { nullable: false })
  createdBy!: User;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
