import {
    Controller,
    Get,
    Post,
    Put,
    Delete,
    Body,
    Param,
    UseGuards,
    HttpCode,
    HttpStatus,
} from '@nestjs/common';
import { PropertiesService } from './properties.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';

@Controller('properties')
@UseGuards(JwtAuthGuard)
export class PropertiesController {
    constructor(private readonly propertiesService: PropertiesService) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    create(
        @Body() createPropertyDto: CreatePropertyDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.propertiesService.create(createPropertyDto, user.tenantId);
    }

    @Get()
    findAll(@CurrentUser() user: CurrentUserPayload) {
        return this.propertiesService.findAll(user.tenantId);
    }

    @Get(':id')
    findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.propertiesService.findOne(id, user.tenantId);
    }

    @Put(':id')
    update(
        @Param('id') id: string,
        @Body() updatePropertyDto: UpdatePropertyDto,
        @CurrentUser() user: CurrentUserPayload,
    ) {
        return this.propertiesService.update(id, updatePropertyDto, user.tenantId);
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    remove(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
        return this.propertiesService.remove(id, user.tenantId);
    }
}
