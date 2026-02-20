import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertiesService {
    constructor(private prisma: PrismaService) { }

    async create(data: CreatePropertyDto, tenantId: string) {
        return this.prisma.property.create({
            data: {
                ...data,
                tenantId,
            },
        });
    }

    async findAll(tenantId: string) {
        return this.prisma.property.findMany({
            where: { tenantId },
            include: {
                buildings: true,
                units: { select: { id: true, status: true, housekeepingStatus: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    async findOne(id: string, tenantId: string) {
        const property = await this.prisma.property.findUnique({
            where: { id },
            include: {
                buildings: { include: { floors: true } },
                units: { include: { unitType: true } },
                unitTypes: true,
            },
        });

        if (!property) {
            throw new NotFoundException(`Property with ID ${id} not found`);
        }

        if (property.tenantId !== tenantId) {
            throw new ForbiddenException('You do not have access to this property');
        }

        return property;
    }

    async update(id: string, data: UpdatePropertyDto, tenantId: string) {
        // Verify ownership
        await this.findOne(id, tenantId);

        return this.prisma.property.update({
            where: { id },
            data,
        });
    }

    async remove(id: string, tenantId: string) {
        // Verify ownership
        await this.findOne(id, tenantId);

        return this.prisma.property.delete({ where: { id } });
    }
}
