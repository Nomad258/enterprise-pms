import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import pg from 'pg';
import * as bcrypt from 'bcrypt';

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool, { schema: 'public' });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
    console.log('🌱 Starting seed...');

    // Clean existing data
    await prisma.booking.deleteMany();
    await prisma.unit.deleteMany();
    await prisma.unitType.deleteMany();
    await prisma.ratePlan.deleteMany();
    await prisma.floor.deleteMany();
    await prisma.building.deleteMany();
    await prisma.property.deleteMany();
    await prisma.guest.deleteMany();
    await prisma.user.deleteMany();
    await prisma.tenant.deleteMany();

    // 1. Create Tenant
    const tenant = await prisma.tenant.create({
        data: {
            name: 'Grand Hotel Group',
            slug: 'grand-hotel-group',
            plan: 'professional',
            billingEmail: 'billing@grandhotelgroup.com',
            defaultCurrency: 'USD',
            timezone: 'America/New_York',
            maxProperties: 10,
            maxUsers: 50,
            maxUnits: 500,
        },
    });
    console.log(`✅ Created tenant: ${tenant.name}`);

    // 2. Create Users
    const passwordHash = await bcrypt.hash('password123', 10);

    const admin = await prisma.user.create({
        data: {
            tenantId: tenant.id,
            email: 'admin@grandhotel.com',
            firstName: 'Admin',
            lastName: 'User',
            passwordHash,
            status: 'active',
        },
    });

    const manager = await prisma.user.create({
        data: {
            tenantId: tenant.id,
            email: 'manager@grandhotel.com',
            firstName: 'Sarah',
            lastName: 'Johnson',
            passwordHash,
            status: 'active',
        },
    });
    console.log(`✅ Created users: ${admin.email}, ${manager.email}`);

    // 3. Create Properties
    const downtownHotel = await prisma.property.create({
        data: {
            tenantId: tenant.id,
            name: 'Downtown Grand Hotel',
            code: 'DGH',
            description: 'Luxury hotel in the heart of downtown Manhattan',
            propertyType: 'hotel',
            addressLine1: '123 Main Street',
            city: 'New York',
            stateProvince: 'NY',
            postalCode: '10001',
            countryCode: 'US',
            checkinTime: '15:00',
            checkoutTime: '11:00',
            status: 'active',
        },
    });

    const seasideResort = await prisma.property.create({
        data: {
            tenantId: tenant.id,
            name: 'Seaside Resort & Spa',
            code: 'SRS',
            description: 'Beachfront resort with world-class amenities',
            propertyType: 'hotel',
            addressLine1: '789 Ocean Drive',
            city: 'Miami Beach',
            stateProvince: 'FL',
            postalCode: '33139',
            countryCode: 'US',
            checkinTime: '16:00',
            checkoutTime: '11:00',
            status: 'active',
        },
    });
    console.log(`✅ Created properties: ${downtownHotel.name}, ${seasideResort.name}`);

    // 4. Create Buildings & Floors
    const mainBuilding = await prisma.building.create({
        data: {
            propertyId: downtownHotel.id,
            name: 'Main Tower',
            code: 'MT',
        },
    });

    const floors = [];
    for (let i = 1; i <= 10; i++) {
        const floor = await prisma.floor.create({
            data: {
                buildingId: mainBuilding.id,
                floorNumber: i,
                name: `Floor ${i}`,
            },
        });
        floors.push(floor);
    }
    console.log(`✅ Created building with ${floors.length} floors`);

    // 5. Create Unit Types
    const standardRoom = await prisma.unitType.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Standard Room',
            code: 'STD',
            category: 'standard',
            maxOccupancy: 2,
            maxAdults: 2,
            defaultRate: 199.99,
        },
    });

    const deluxeRoom = await prisma.unitType.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Deluxe Suite',
            code: 'DLX',
            category: 'deluxe',
            maxOccupancy: 3,
            maxAdults: 2,
            maxChildren: 1,
            defaultRate: 349.99,
        },
    });

    const penthouse = await prisma.unitType.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Penthouse Suite',
            code: 'PH',
            category: 'suite',
            maxOccupancy: 4,
            maxAdults: 2,
            maxChildren: 2,
            defaultRate: 799.99,
        },
    });
    console.log('✅ Created unit types');

    // 6. Create Units
    const statuses = ['vacant', 'occupied', 'dirty', 'cleaning', 'maintenance'];
    const hkStatuses = ['clean', 'dirty', 'inspected'];
    const units = [];

    for (let floor = 0; floor < 5; floor++) {
        for (let room = 1; room <= 5; room++) {
            const unitNumber = `${floor + 1}0${room}`;
            const unitType = room <= 3 ? standardRoom : room <= 4 ? deluxeRoom : penthouse;
            const status = statuses[Math.floor(Math.random() * statuses.length)];
            const hkStatus = hkStatuses[Math.floor(Math.random() * hkStatuses.length)];

            const unit = await prisma.unit.create({
                data: {
                    tenantId: tenant.id,
                    propertyId: downtownHotel.id,
                    buildingId: mainBuilding.id,
                    floorId: floors[floor].id,
                    unitTypeId: unitType.id,
                    unitNumber,
                    name: `Room ${unitNumber}`,
                    status,
                    housekeepingStatus: hkStatus,
                },
            });
            units.push(unit);
        }
    }
    console.log(`✅ Created ${units.length} units`);

    // 7. Create Rate Plans
    const ratePlan = await prisma.ratePlan.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Best Available Rate',
            code: 'BAR',
            baseRate: 199.99,
            currency: 'USD',
        },
    });

    await prisma.ratePlan.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Corporate Rate',
            code: 'CORP',
            baseRate: 169.99,
            currency: 'USD',
        },
    });

    await prisma.ratePlan.create({
        data: {
            tenantId: tenant.id,
            propertyId: downtownHotel.id,
            name: 'Weekend Special',
            code: 'WKND',
            baseRate: 229.99,
            currency: 'USD',
        },
    });
    console.log('✅ Created rate plans');

    // 8. Create Guests
    const guestsData = [
        { firstName: 'John', lastName: 'Smith', email: 'john.smith@example.com', phone: '+1-555-0101', guestType: 'regular', nationality: 'US' },
        { firstName: 'Jane', lastName: 'Doe', email: 'jane.doe@example.com', phone: '+1-555-0102', guestType: 'vip', isVip: true, nationality: 'US', totalStays: 12, totalNights: 36 },
        { firstName: 'Michael', lastName: 'Johnson', email: 'michael.j@example.com', phone: '+1-555-0103', guestType: 'corporate', nationality: 'UK', totalStays: 8, totalNights: 24 },
        { firstName: 'Ahmed', lastName: 'Hassan', email: 'ahmed.h@example.com', phone: '+971-55-0104', guestType: 'regular', nationality: 'AE' },
        { firstName: 'Maria', lastName: 'Garcia', email: 'maria.g@example.com', phone: '+34-555-0105', guestType: 'repeat', nationality: 'ES', totalStays: 5, totalNights: 15 },
    ];

    const guests = [];
    for (const gd of guestsData) {
        const guest = await prisma.guest.create({
            data: {
                tenantId: tenant.id,
                ...gd,
            },
        });
        guests.push(guest);
    }
    console.log(`✅ Created ${guests.length} guests`);

    // 9. Create Bookings
    const today = new Date();
    const bookingsData = [
        { status: 'confirmed', source: 'direct', dayOffset: 2, nights: 3, guest: 0, totalAmount: 599.97, amountPaid: 599.97, balanceDue: 0 },
        { status: 'checked_in', source: 'booking_com', dayOffset: -1, nights: 4, guest: 1, totalAmount: 1399.96, amountPaid: 1399.96, balanceDue: 0 },
        { status: 'confirmed', source: 'airbnb', dayOffset: 5, nights: 2, guest: 2, totalAmount: 399.98, amountPaid: 0, balanceDue: 399.98 },
        { status: 'checked_out', source: 'direct', dayOffset: -5, nights: 3, guest: 3, totalAmount: 599.97, amountPaid: 599.97, balanceDue: 0 },
        { status: 'cancelled', source: 'expedia', dayOffset: 10, nights: 5, guest: 4, totalAmount: 999.95, amountPaid: 0, balanceDue: 0 },
        { status: 'confirmed', source: 'direct', dayOffset: 1, nights: 2, guest: 0, totalAmount: 399.98, amountPaid: 399.98, balanceDue: 0 },
        { status: 'tentative', source: 'direct', dayOffset: 7, nights: 4, guest: 1, totalAmount: 1399.96, amountPaid: 0, balanceDue: 1399.96 },
        { status: 'confirmed', source: 'booking_com', dayOffset: 3, nights: 3, guest: 2, totalAmount: 1049.97, amountPaid: 1049.97, balanceDue: 0 },
        { status: 'checked_in', source: 'direct', dayOffset: 0, nights: 2, guest: 3, totalAmount: 699.98, amountPaid: 350, balanceDue: 349.98 },
        { status: 'confirmed', source: 'airbnb', dayOffset: 14, nights: 7, guest: 4, totalAmount: 2399.93, amountPaid: 2399.93, balanceDue: 0 },
    ];

    let bookingCount = 0;
    for (const bd of bookingsData) {
        const checkIn = new Date(today);
        checkIn.setDate(today.getDate() + bd.dayOffset);
        const checkOut = new Date(checkIn);
        checkOut.setDate(checkIn.getDate() + bd.nights);

        await prisma.booking.create({
            data: {
                tenantId: tenant.id,
                propertyId: downtownHotel.id,
                confirmationNumber: `DGH-${today.getFullYear()}-${String(bookingCount + 1).padStart(4, '0')}`,
                checkIn,
                checkOut,
                nights: bd.nights,
                status: bd.status,
                source: bd.source,
                ratePlanId: ratePlan.id,
                totalAmount: bd.totalAmount,
                amountPaid: bd.amountPaid,
                balanceDue: bd.balanceDue,
                adultCount: 2,
                childCount: 0,
                units: { connect: [{ id: units[bookingCount % units.length].id }] },
            },
        });
        bookingCount++;
    }
    console.log(`✅ Created ${bookingCount} bookings`);

    console.log('\n🎉 Seed completed successfully!');
    console.log(`\n📋 Login credentials:`);
    console.log(`   Admin:   admin@grandhotel.com / password123`);
    console.log(`   Manager: manager@grandhotel.com / password123`);
}

main()
    .catch((e) => {
        console.error('❌ Seed failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
