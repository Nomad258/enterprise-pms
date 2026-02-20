import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateHousekeepingTaskDto } from './dto/create-housekeeping-task.dto';
import { UpdateHousekeepingTaskDto } from './dto/update-housekeeping-task.dto';

@Injectable()
export class HousekeepingService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateHousekeepingTaskDto, tenantId: string) {
    // Verify property belongs to tenant
    const property = await this.prisma.property.findUnique({
      where: { id: data.propertyId },
    });

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    if (property.tenantId !== tenantId) {
      throw new ForbiddenException('You do not have access to this property');
    }

    // Verify unit exists
    const unit = await this.prisma.unit.findUnique({
      where: { id: data.unitId },
    });

    if (!unit) {
      throw new NotFoundException('Unit not found');
    }

    if (unit.propertyId !== data.propertyId) {
      throw new BadRequestException('Unit does not belong to the specified property');
    }

    // Create task
    const task = await this.prisma.housekeepingTask.create({
      data: {
        ...data,
        tenantId,
        assignedAt: data.assignedTo ? new Date() : null,
      },
    });

    return task;
  }

  async findAll(tenantId: string, filters?: { propertyId?: string; status?: string; unitId?: string }) {
    const where: any = { tenantId };

    if (filters?.propertyId) {
      where.propertyId = filters.propertyId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.unitId) {
      where.unitId = filters.unitId;
    }

    return this.prisma.housekeepingTask.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { createdAt: 'desc' },
      ],
    });
  }

  async findOne(id: string, tenantId: string) {
    const task = await this.prisma.housekeepingTask.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException(`Housekeeping task with ID ${id} not found`);
    }

    if (task.tenantId !== tenantId) {
      throw new ForbiddenException('You do not have access to this task');
    }

    return task;
  }

  async update(id: string, data: UpdateHousekeepingTaskDto, tenantId: string) {
    const task = await this.findOne(id, tenantId);

    // Auto-set timestamps based on status changes
    const updateData: any = { ...data };

    if (data.status === 'in_progress' && task.status === 'pending') {
      updateData.startedAt = new Date();
    }

    if (data.status === 'completed' && task.status !== 'completed') {
      updateData.completedAt = new Date();

      // Calculate actual duration if started
      if (task.startedAt) {
        updateData.actualDuration = Math.floor(
          (new Date().getTime() - task.startedAt.getTime()) / 60000
        );
      }
    }

    if (data.assignedTo && !task.assignedTo) {
      updateData.assignedAt = new Date();
    }

    return this.prisma.housekeepingTask.update({
      where: { id },
      data: updateData,
    });
  }

  async delete(id: string, tenantId: string) {
    await this.findOne(id, tenantId);

    return this.prisma.housekeepingTask.delete({
      where: { id },
    });
  }

  async startTask(id: string, tenantId: string) {
    return this.update(id, { status: 'in_progress' }, tenantId);
  }

  async completeTask(id: string, tenantId: string, completionNotes?: string) {
    return this.update(id, { status: 'completed', completionNotes }, tenantId);
  }

  async getDashboard(tenantId: string, propertyId?: string) {
    const where: any = { tenantId };
    if (propertyId) {
      where.propertyId = propertyId;
    }

    const [pending, inProgress, completed, cancelled] = await Promise.all([
      this.prisma.housekeepingTask.count({ where: { ...where, status: 'pending' } }),
      this.prisma.housekeepingTask.count({ where: { ...where, status: 'in_progress' } }),
      this.prisma.housekeepingTask.count({ where: { ...where, status: 'completed' } }),
      this.prisma.housekeepingTask.count({ where: { ...where, status: 'cancelled' } }),
    ]);

    const urgentTasks = await this.prisma.housekeepingTask.findMany({
      where: {
        ...where,
        priority: 'urgent',
        status: { in: ['pending', 'in_progress'] },
      },
      take: 10,
      orderBy: { createdAt: 'asc' },
    });

    return {
      summary: {
        pending,
        inProgress,
        completed,
        cancelled,
        total: pending + inProgress + completed + cancelled,
      },
      urgentTasks,
    };
  }
}
