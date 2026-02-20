import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

export interface ChannelAdapter {
    name: string;
    displayName: string;
    logo: string;
    connect(credentials: Record<string, string>): Promise<{ externalId: string }>;
    disconnect(externalId: string): Promise<void>;
    syncRates(propertyId: string): Promise<{ synced: number; errors: string[] }>;
    syncAvailability(propertyId: string): Promise<{ synced: number; errors: string[] }>;
    syncBookings(propertyId: string): Promise<{ imported: number; errors: string[] }>;
}

// Mock adapter factory
function createMockAdapter(name: string, displayName: string): ChannelAdapter {
    return {
        name,
        displayName,
        logo: `/channels/${name}.svg`,
        async connect() {
            // Simulate API call delay
            await new Promise((r) => setTimeout(r, 500));
            return { externalId: `${name}-ext-${Date.now()}` };
        },
        async disconnect() {
            await new Promise((r) => setTimeout(r, 300));
        },
        async syncRates() {
            await new Promise((r) => setTimeout(r, 1000));
            return { synced: Math.floor(Math.random() * 20) + 5, errors: [] };
        },
        async syncAvailability() {
            await new Promise((r) => setTimeout(r, 1000));
            return { synced: Math.floor(Math.random() * 30) + 10, errors: [] };
        },
        async syncBookings() {
            await new Promise((r) => setTimeout(r, 1500));
            const imported = Math.floor(Math.random() * 5);
            return { imported, errors: [] };
        },
    };
}

@Injectable()
export class ChannelManagerService {
    private adapters: Map<string, ChannelAdapter> = new Map();

    constructor(private prisma: PrismaService) {
        // Register mock adapters
        this.adapters.set('airbnb', createMockAdapter('airbnb', 'Airbnb'));
        this.adapters.set('booking_com', createMockAdapter('booking_com', 'Booking.com'));
        this.adapters.set('expedia', createMockAdapter('expedia', 'Expedia'));
    }

    getAvailableChannels() {
        return Array.from(this.adapters.values()).map((a) => ({
            name: a.name,
            displayName: a.displayName,
            logo: a.logo,
        }));
    }

    async getConnections(tenantId: string) {
        return this.prisma.channelConnection.findMany({
            where: { tenantId },
            orderBy: { createdAt: 'desc' },
        });
    }

    async connect(tenantId: string, propertyId: string, channelName: string, credentials: Record<string, string>) {
        const adapter = this.adapters.get(channelName);
        if (!adapter) throw new Error(`Unknown channel: ${channelName}`);

        const result = await adapter.connect(credentials);

        return this.prisma.channelConnection.upsert({
            where: {
                tenantId_propertyId_channelName: { tenantId, propertyId, channelName },
            },
            create: {
                tenantId,
                propertyId,
                channelName,
                status: 'connected',
                credentials,
                externalId: result.externalId,
                lastSyncAt: new Date(),
            },
            update: {
                status: 'connected',
                credentials,
                externalId: result.externalId,
                lastSyncAt: new Date(),
                syncErrors: [],
            },
        });
    }

    async disconnect(id: string) {
        const connection = await this.prisma.channelConnection.findUnique({ where: { id } });
        if (!connection) throw new Error('Connection not found');

        const adapter = this.adapters.get(connection.channelName);
        if (adapter && connection.externalId) {
            await adapter.disconnect(connection.externalId);
        }

        return this.prisma.channelConnection.update({
            where: { id },
            data: { status: 'disconnected', externalId: null },
        });
    }

    async sync(id: string) {
        const connection = await this.prisma.channelConnection.findUnique({ where: { id } });
        if (!connection) throw new Error('Connection not found');

        const adapter = this.adapters.get(connection.channelName);
        if (!adapter) throw new Error(`Unknown channel: ${connection.channelName}`);

        await this.prisma.channelConnection.update({
            where: { id },
            data: { status: 'syncing' },
        });

        try {
            const [rates, availability, bookings] = await Promise.all([
                adapter.syncRates(connection.propertyId),
                adapter.syncAvailability(connection.propertyId),
                adapter.syncBookings(connection.propertyId),
            ]);

            const allErrors = [...rates.errors, ...availability.errors, ...bookings.errors];

            return this.prisma.channelConnection.update({
                where: { id },
                data: {
                    status: allErrors.length > 0 ? 'error' : 'connected',
                    lastSyncAt: new Date(),
                    syncErrors: allErrors,
                },
            });
        } catch (error) {
            return this.prisma.channelConnection.update({
                where: { id },
                data: {
                    status: 'error',
                    syncErrors: [String(error)],
                },
            });
        }
    }
}
