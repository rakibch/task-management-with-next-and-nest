import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('audit_logs')
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  actorId: string;

  @Column()
  actorName: string;

  @Column()
  action: string;

  @Column({ nullable: true })
  targetTaskId: string;

  @Column({ type: 'jsonb', nullable: true })
  details: object;

  @CreateDateColumn()
  createdAt: Date;
}