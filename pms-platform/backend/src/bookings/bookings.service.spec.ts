import { Test, TestingModule } from '@nestjs/testing';
import { BookingsService } from './bookings.service';
import { PrismaService } from '../prisma/prisma.service';
import { NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';

describe('BookingsService', () => {
  let service: BookingsService;
  let prismaService: PrismaService;

  const mockPrismaService = {
    booking: {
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
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BookingsService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<BookingsService>(BookingsService);
    prismaService = module.get<PrismaService>(PrismaService);
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const tenantId = 'tenant-123';
    const createDto = {
      propertyId: 'property-123',
      checkIn: '2026-03-01',
      checkOut: '2026-03-05',
      nights: 4,
      totalAmount: 800,
      adultCount: 2,
      unitIds: ['unit-123'],
    };

    it('should create a booking successfully', async () => {
      const mockProperty = { id: 'property-123', tenantId };
      const mockBooking = {
        id: 'booking-123',
        confirmationNumber: 'BK-2026-000001',
        ...createDto,
        tenantId,
      };

      mockPrismaService.property.findUnique.mockResolvedValue(mockProperty);
      mockPrismaService.booking.findMany.mockResolvedValue([]); // No overlapping bookings
      mockPrismaService.booking.count.mockResolvedValue(0);
      mockPrismaService.booking.create.mockResolvedValue(mockBooking);

      const result = await service.create(createDto, tenantId);

      expect(result).toEqual(mockBooking);
      expect(mockPrismaService.property.findUnique).toHaveBeenCalledWith({
        where: { id: createDto.propertyId },
      });
      expect(mockPrismaService.booking.create).toHaveBeenCalled();
    });

    it('should throw NotFoundException when property does not exist', async () => {
      mockPrismaService.property.findUnique.mockResolvedValue(null);

      await expect(service.create(createDto, tenantId)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when property belongs to different tenant', async () => {
      const mockProperty = { id: 'property-123', tenantId: 'different-tenant' };
      mockPrismaService.property.findUnique.mockResolvedValue(mockProperty);

      await expect(service.create(createDto, tenantId)).rejects.toThrow(ForbiddenException);
    });

    it('should throw ConflictException when units are not available', async () => {
      const mockProperty = { id: 'property-123', tenantId };
      const overlappingBooking = {
        id: 'existing-booking',
        checkIn: new Date('2026-03-02'),
        checkOut: new Date('2026-03-04'),
        status: 'confirmed',
      };

      mockPrismaService.property.findUnique.mockResolvedValue(mockProperty);
      mockPrismaService.booking.findMany.mockResolvedValue([overlappingBooking]);

      await expect(service.create(createDto, tenantId)).rejects.toThrow(ConflictException);
    });
  });

  describe('checkIn', () => {
    const tenantId = 'tenant-123';
    const bookingId = 'booking-123';

    it('should check in a booking successfully', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'confirmed',
        units: [{ id: 'unit-123' }],
      };

      const updatedBooking = { ...mockBooking, status: 'checked_in' };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);
      mockPrismaService.booking.update.mockResolvedValue(updatedBooking);

      const result = await service.checkIn(bookingId, tenantId);

      expect(result.status).toBe('checked_in');
      expect(mockPrismaService.booking.update).toHaveBeenCalledWith({
        where: { id: bookingId },
        data: expect.objectContaining({
          status: 'checked_in',
        }),
        include: { units: true },
      });
    });

    it('should throw ConflictException when booking is already checked in', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'checked_in',
      };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

      await expect(service.checkIn(bookingId, tenantId)).rejects.toThrow(ConflictException);
    });
  });

  describe('checkOut', () => {
    const tenantId = 'tenant-123';
    const bookingId = 'booking-123';

    it('should check out a booking successfully', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'checked_in',
        units: [{ id: 'unit-123' }],
      };

      const updatedBooking = { ...mockBooking, status: 'checked_out' };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);
      mockPrismaService.booking.update.mockResolvedValue(updatedBooking);

      const result = await service.checkOut(bookingId, tenantId);

      expect(result.status).toBe('checked_out');
    });

    it('should throw ConflictException when booking is not checked in', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'confirmed',
      };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

      await expect(service.checkOut(bookingId, tenantId)).rejects.toThrow(ConflictException);
    });
  });

  describe('cancel', () => {
    const tenantId = 'tenant-123';
    const bookingId = 'booking-123';

    it('should cancel a booking successfully', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'confirmed',
      };

      const cancelledBooking = { ...mockBooking, status: 'cancelled' };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);
      mockPrismaService.booking.update.mockResolvedValue(cancelledBooking);

      const result = await service.cancel(bookingId, tenantId);

      expect(result.status).toBe('cancelled');
    });

    it('should throw ConflictException when booking is already checked in', async () => {
      const mockBooking = {
        id: bookingId,
        tenantId,
        status: 'checked_in',
      };

      mockPrismaService.booking.findUnique.mockResolvedValue(mockBooking);

      await expect(service.cancel(bookingId, tenantId)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    const tenantId = 'tenant-123';

    it('should return all bookings for tenant', async () => {
      const mockBookings = [
        { id: 'booking-1', tenantId, status: 'confirmed' },
        { id: 'booking-2', tenantId, status: 'checked_in' },
      ];

      mockPrismaService.booking.findMany.mockResolvedValue(mockBookings);

      const result = await service.findAll(tenantId);

      expect(result).toEqual(mockBookings);
      expect(mockPrismaService.booking.findMany).toHaveBeenCalledWith({
        where: { tenantId },
        include: { units: true },
        orderBy: { createdAt: 'desc' },
      });
    });

    it('should filter bookings by property', async () => {
      const propertyId = 'property-123';
      mockPrismaService.booking.findMany.mockResolvedValue([]);

      await service.findAll(tenantId, { propertyId });

      expect(mockPrismaService.booking.findMany).toHaveBeenCalledWith({
        where: { tenantId, propertyId },
        include: { units: true },
        orderBy: { createdAt: 'desc' },
      });
    });
  });
});
