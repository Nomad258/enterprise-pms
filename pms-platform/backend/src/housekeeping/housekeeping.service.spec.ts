import { Test, TestingModule } from '@nestjs/testing';
import { HousekeepingService } from './housekeeping.service';
import { PrismaService } from '../prisma/prisma.service';

describe('HousekeepingService', () => {
  let service: HousekeepingService;

  const mockPrismaService = {
    housekeepingTask: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
    },
    property: {
      findUnique: jest.fn(),
    },
    unit: {
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HousekeepingService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<HousekeepingService>(HousekeepingService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('startTask', () => {
    it('should update status to in_progress', async () => {
      const taskId = 'task-123';
      const tenantId = 'tenant-123';

      mockPrismaService.housekeepingTask.findUnique.mockResolvedValue({
        id: taskId,
        tenantId,
        status: 'pending',
        startedAt: null,
      });

      mockPrismaService.housekeepingTask.update.mockResolvedValue({
        id: taskId,
        status: 'in_progress',
        startedAt: new Date(),
      });

      const result = await service.startTask(taskId, tenantId);

      expect(mockPrismaService.housekeepingTask.update).toHaveBeenCalledWith({
        where: { id: taskId },
        data: expect.objectContaining({
          status: 'in_progress',
          startedAt: expect.any(Date),
        }),
      });
    });
  });

  describe('completeTask', () => {
    it('should calculate actual duration when completing task', async () => {
      const taskId = 'task-123';
      const tenantId = 'tenant-123';
      const startedAt = new Date(Date.now() - 30 * 60 * 1000); // 30 mins ago

      mockPrismaService.housekeepingTask.findUnique.mockResolvedValue({
        id: taskId,
        tenantId,
        status: 'in_progress',
        startedAt,
      });

      mockPrismaService.housekeepingTask.update.mockResolvedValue({
        id: taskId,
        status: 'completed',
        completedAt: new Date(),
        actualDuration: 30,
      });

      const result = await service.completeTask(taskId, tenantId, 'Task completed');

      expect(mockPrismaService.housekeepingTask.update).toHaveBeenCalledWith({
        where: { id: taskId },
        data: expect.objectContaining({
          status: 'completed',
          completedAt: expect.any(Date),
          actualDuration: expect.any(Number),
        }),
      });
    });
  });
});
