import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog } from './audit-log.entity';

interface LogPayload {
  actorId: string;
  actorName: string;
  action: string;
  targetTaskId?: string;
  details?: object;
}

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLog)
    private auditLogRepository: Repository<AuditLog>,
  ) {}

  async log(payload: LogPayload): Promise<void> {
    const entry = this.auditLogRepository.create(payload);
    await this.auditLogRepository.save(entry);
  }

  async findAll(): Promise<AuditLog[]> {
    return this.auditLogRepository.find({
      order: { createdAt: 'DESC' },
    });
  }
}