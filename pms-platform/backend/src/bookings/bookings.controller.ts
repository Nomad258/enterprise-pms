import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    Query,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';

@Controller('bookings')
@UseGuards(JwtAuthGuard)
export class BookingsController {
    constructor(private readonly bookingsService: BookingsService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() createBookingDto: CreateBookingDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.bookingsService.create(createBookingDto, user.tenantId);
    }

    @Get()
    findAll(
        @CurrentUser() user: CurrentUserPayload,
        @Query('status') status?: string,
        @Query('propertyId') propertyId?: string,
        @Query('dateFrom') dateFrom?: string,
        @Query('dateTo') dateTo?: string,
    ) {
        return this.bookingsService.findAll(user.tenantId, {
            status,
            propertyId,
            dateFrom,
            dateTo,
        });
    }

    @Get(':id')
    findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.bookingsService.findOne(id, user.tenantId);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updateBookingDto: UpdateBookingDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.bookingsService.update(id, updateBookingDto, user.tenantId);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.bookingsService.remove(id, user.tenantId);
    }

    @Post(':id/checkin')
    @HttpCode(HttpStatus.OK)
    checkIn(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.bookingsService.checkIn(id, user.tenantId);
    }

    @Post(':id/checkout')
    @HttpCode(HttpStatus.OK)
    checkOut(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.bookingsService.checkOut(id, user.tenantId);
    }

    @Post(':id/cancel')
    @HttpCode(HttpStatus.OK)
    cancel(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.bookingsService.cancel(id, user.tenantId);
    }
}
