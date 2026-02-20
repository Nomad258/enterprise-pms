import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMaintenanceRequestDto } from './dto/create-maintenance-request.dto';
import { UpdateMaintenanceRequestDto } from './dto/update-maintenance-request.dto';

@Injectable()
export class MaintenanceService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateMaintenanceRequestDto, tenantId: string) {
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

    // Verify unit if provided
    if (data.unitId) {
      const unit = await this.prisma.unit.findUnique({
        where: { id: data.unitId },
      });

      if (!unit) {
        throw new NotFoundException('Unit not found');
      }

      if (unit.propertyId !== data.propertyId) {
        throw new BadRequestException('Unit does not belong to the specified property');
      }
    }

    // Create maintenance request
    const request = await this.prisma.maintenanceRequest.create({
      data: {
        ...data,
        tenantId,
        assignedAt: data.assignedTo ? new Date() : null,
        scheduledFor: data.scheduledFor ? new Date(data.scheduledFor) : null,
      },
    });

    return request;
  }

  async findAll(
    tenantId: string,
    filters?: {
      propertyId?: string;
      status?: string;
      priority?: string;
      category?: string;
      unitId?: string;
    }
  ) {
    const where: any = { tenantId };

    if (filters?.propertyId) {
      where.propertyId = filters.propertyId;
    }

    if (filters?.status) {
      where.status = filters.status;
    }

    if (filters?.priority) {
      where.priority = filters.priority;
    }

    if (filters?.category) {
      where.category = filters.category;
    }

    if (filters?.unitId) {
      where.unitId = filters.unitId;
    }

    return this.prisma.maintenanceRequest.findMany({
      where,
      orderBy: [
        { priority: 'desc' },
        { reportedAt: 'desc' },
      ],
    });
  }

  async findOne(id: string, tenantId: string) {
    const request = await this.prisma.maintenanceRequest.findUnique({
      where: { id },
    });

    if (!request) {
      throw new NotFoundException(`Maintenance request with ID ${id} not found`);
    }

    if (request.tenantId !== tenantId) {
      throw new ForbiddenException('You do not have access to this request');
    }

    return request;
  }

  async update(id: string, data: UpdateMaintenanceRequestDto, tenantId: string) {
    const request = await this.findOne(id, tenantId);

    // Auto-set timestamps based on status changes
    const updateData: any = { ...data };

    if (data.status === 'assigned' && request.status === 'reported') {
      updateData.assignedAt = new Date();
    }

    if (data.status === 'in_progress' && request.status !== 'in_progress') {
      updateData.startedAt = new Date();
    }

    if (data.status === 'completed' && request.status !== 'completed') {
      updateData.completedAt = new Date();
    }

    if (data.assignedTo && !request.assignedTo) {
      updateData.assignedAt = new Date();
    }

    if (data.scheduledFor) {
      updateData.scheduledFor = new Date(data.scheduledFor);
    }

    return this.prisma.maintenanceRequest.update({
      where: { id },
      data: updateData,
    });
  }

  async delete(id: string, tenantId: string) {
    await this.findOne(id, tenantId);

    return this.prisma.maintenanceRequest.delete({
      where: { id },
    });
  }

  async assignRequest(id: string, assignedTo: string, tenantId: string) {
    return this.update(id, { status: 'assigned', assignedTo }, tenantId);
  }

  async startWork(id: string, tenantId: string) {
    return this.update(id, { status: 'in_progress' }, tenantId);
  }

  async completeWork(
    id: string,
    tenantId: string,
    completionData: { completionNotes?: string; actualCost?: number }
  ) {
    return this.update(
      id,
      {
        status: 'completed',
        completionNotes: completionData.completionNotes,
        actualCost: completionData.actualCost,
      },
      tenantId
    );
  }

  async getDashboard(tenantId: string, propertyId?: string) {
    const where: any = { tenantId };
    if (propertyId) {
      where.propertyId = propertyId;
    }

    const [
      reported,
      assigned,
      inProgress,
      onHold,
      completed,
      cancelled,
    ] = await Promise.all([
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'reported' } }),
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'assigned' } }),
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'in_progress' } }),
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'on_hold' } }),
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'completed' } }),
      this.prisma.maintenanceRequest.count({ where: { ...where, status: 'cancelled' } }),
    ]);

    const criticalRequests = await this.prisma.maintenanceRequest.findMany({
      where: {
        ...where,
        priority: { in: ['urgent', 'critical'] },
        status: { in: ['reported', 'assigned', 'in_progress'] },
      },
      take: 10,
      orderBy: { reportedAt: 'asc' },
    });

    const categoryBreakdown = await this.prisma.maintenanceRequest.groupBy({
      by: ['category'],
      where: { ...where, status: { not: 'cancelled' } },
      _count: { category: true },
    });

    return {
      summary: {
        reported,
        assigned,
        inProgress,
        onHold,
        completed,
        cancelled,
        total: reported + assigned + inProgress + onHold + completed + cancelled,
      },
      criticalRequests,
      categoryBreakdown: categoryBreakdown.map((item) => ({
        category: item.category,
        count: item._count.category,
      })),
    };
  }
}
