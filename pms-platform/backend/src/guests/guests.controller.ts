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
    ParseIntPipe,
    DefaultValuePipe,
} from '@nestjs/common';
import { GuestsService } from './guests.service';
import { CreateGuestDto } from './dto/create-guest.dto';
import { UpdateGuestDto } from './dto/update-guest.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';

@Controller('guests')
@UseGuards(JwtAuthGuard)
export class GuestsController {
    constructor(private readonly guestsService: GuestsService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() createGuestDto: CreateGuestDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.guestsService.create(createGuestDto, user.tenantId);
    }

    @Get()
    findAll(
        @CurrentUser() user: CurrentUserPayload,
        @Query('search') search?: string,
        @Query('guestType') guestType?: string,
        @Query('isVip') isVip?: string,
        @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number = 1,
        @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number = 50,
    ) {
        return this.guestsService.findAll(user.tenantId, {
            search,
            guestType,
            isVip: isVip === 'true',
            page,
            limit,
        });
    }

    @Get(':id')
    findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.guestsService.findOne(id, user.tenantId);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updateGuestDto: UpdateGuestDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.guestsService.update(id, updateGuestDto, user.tenantId);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.guestsService.remove(id, user.tenantId);
    }
}
