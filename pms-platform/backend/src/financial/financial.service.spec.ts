import { Test, TestingModule } from '@nestjs/testing';
import { FinancialService } from './financial.service';
import { PrismaService } from '../prisma/prisma.service';

describe('FinancialService', () => {
  let service: FinancialService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    invoice: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
    booking: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FinancialService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<FinancialService>(FinancialService);
    prismaService = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateInvoice', () => {
    it('should generate an invoice with proper number format', async () => {
      const tenantId = 'tenant-123';
      const invoiceData = {
        bookingId: 'booking-123',
        items: [{ description: 'Room Charge', quantity: 1, unitPrice: 100, amount: 100 }],
        subtotal: 100,
        total: 100,
      };

      mockPrismaService.booking.findUnique.mockResolvedValue({
        id: 'booking-123',
        tenantId,
      });
      mockPrismaService.invoice.count.mockResolvedValue(5);
      mockPrismaService.invoice.create.mockResolvedValue({
        id: 'invoice-123',
        invoiceNumber: 'INV-202602-000006',
        ...invoiceData,
      });

      const result = await service.generateInvoice(invoiceData, tenantId);

      expect(result.invoiceNumber).toMatch(/^INV-\d{6}-\d{6}$/);
      expect(mockPrismaService.invoice.create).toHaveBeenCalled();
    });
  });

  describe('getFinancialSummary', () => {
    it('should calculate financial summary correctly', async () => {
      const tenantId = 'tenant-123';
      const mockBookings = [
        { totalAmount: 1000, amountPaid: 500, balanceDue: 500 },
        { totalAmount: 2000, amountPaid: 2000, balanceDue: 0 },
      ];

      mockPrismaService.booking.findMany.mockResolvedValue(mockBookings);

      const result = await service.getFinancialSummary(tenantId);

      expect(result.totalRevenue).toBe(3000);
      expect(result.amountCollected).toBe(2500);
      expect(result.outstandingBalance).toBe(500);
      expect(result.bookingCount).toBe(2);
    });
  });
});
