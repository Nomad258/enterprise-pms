import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { TenantsModule } from './tenants/tenants.module';
import { PropertiesModule } from './properties/properties.module';
import { UsersModule } from './users/users.module';
import { BookingsModule } from './bookings/bookings.module';
import { GuestsModule } from './guests/guests.module';
import { ChannelManagerModule } from './channel-manager/channel-manager.module';
import { FinancialModule } from './financial/financial.module';
import { HousekeepingModule } from './housekeeping/housekeeping.module';
import { MaintenanceModule } from './maintenance/maintenance.module';
import { CacheModule } from './cache/cache.module';

@Module({
  imports: [
    CacheModule,
    PrismaModule,
    AuthModule,
    TenantsModule,
    PropertiesModule,
    UsersModule,
    BookingsModule,
    GuestsModule,
    ChannelManagerModule,
    FinancialModule,
    HousekeepingModule,
    MaintenanceModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
