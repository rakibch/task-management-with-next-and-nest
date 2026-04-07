import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task, TaskStatus } from './task.entity';
import { AuditLogsService } from '../audit-logs/audit-logs.service';
import { User, UserRole } from '../users/user.entity';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
    private auditLogsService: AuditLogsService,
  ) {}

  async findAll(user: User): Promise<Task[]> {
    if (user.role === UserRole.ADMIN) {
      return this.tasksRepository.find();
    }
    return this.tasksRepository.find({
      where: { assignedUserId: user.id },
    });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({ where: { id } });
    if (!task) throw new NotFoundException('Task not found');
    return task;
  }

  async create(
    data: { title: string; description?: string; assignedUserId?: string },
    actor: User,
  ): Promise<Task> {
    const task = this.tasksRepository.create(data);
    const saved = await this.tasksRepository.save(task);

    await this.auditLogsService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: 'TASK_CREATED',
      targetTaskId: saved.id,
      details: { title: saved.title, assignedUserId: saved.assignedUserId },
    });

    return saved;
  }

  async update(
    id: string,
    data: { title?: string; description?: string; assignedUserId?: string },
    actor: User,
  ): Promise<Task> {
    const task = await this.findOne(id);
    const before = { ...task };

    Object.assign(task, data);
    const updated = await this.tasksRepository.save(task);

    await this.auditLogsService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: 'TASK_UPDATED',
      targetTaskId: id,
      details: {
        before: { title: before.title, description: before.description, assignedUserId: before.assignedUserId },
        after: { title: updated.title, description: updated.description, assignedUserId: updated.assignedUserId },
      },
    });

    return updated;
  }

  async updateStatus(
    id: string,
    status: TaskStatus,
    actor: User,
  ): Promise<Task> {
    const task = await this.findOne(id);

    // Regular users can only update their own tasks
    if (
      actor.role === UserRole.USER &&
      task.assignedUserId !== actor.id
    ) {
      throw new ForbiddenException('You can only update your own tasks');
    }

    const oldStatus = task.status;
    task.status = status;
    const updated = await this.tasksRepository.save(task);

    await this.auditLogsService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: 'STATUS_CHANGED',
      targetTaskId: id,
      details: { from: oldStatus, to: status },
    });

    return updated;
  }

  async remove(id: string, actor: User): Promise<void> {
    const task = await this.findOne(id);

    await this.auditLogsService.log({
      actorId: actor.id,
      actorName: actor.name,
      action: 'TASK_DELETED',
      targetTaskId: id,
      details: { title: task.title },
    });

    await this.tasksRepository.remove(task);
  }
}