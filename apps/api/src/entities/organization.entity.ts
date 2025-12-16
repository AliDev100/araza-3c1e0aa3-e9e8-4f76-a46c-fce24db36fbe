import { Column, Entity, OneToMany, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { Task } from './task.entity';

@Entity()
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @ManyToOne(() => Organization, { nullable: true })
  parentOrganization?: Organization | null;

  @OneToMany(() => User, (u) => u.organization)
  users?: User[];

  @OneToMany(() => Task, (t) => t.organization)
  tasks?: Task[];
}
