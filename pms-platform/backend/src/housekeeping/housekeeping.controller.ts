import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { HousekeepingService } from './housekeeping.service';
import { CreateHousekeepingTaskDto } from './dto/create-housekeeping-task.dto';
import { UpdateHousekeepingTaskDto } from './dto/update-housekeeping-task.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('housekeeping')
@UseGuards(JwtAuthGuard)
export class HousekeepingController {
  constructor(private readonly housekeepingService: HousekeepingService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createDto: CreateHousekeepingTaskDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.housekeepingService.create(createDto, user.tenantId);
  }

  @Get()
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('propertyId') propertyId?: string,
    @Query('status') status?: string,
    @Query('unitId') unitId?: string,
  ) {
    return this.housekeepingService.findAll(user.tenantId, {
      propertyId,
      status,
      unitId,
    });
  }

  @Get('dashboard')
  getDashboard(
    @CurrentUser() user: CurrentUserPayload,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.housekeepingService.getDashboard(user.tenantId, propertyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.housekeepingService.findOne(id, user.tenantId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateHousekeepingTaskDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.housekeepingService.update(id, updateDto, user.tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.housekeepingService.delete(id, user.tenantId);
  }

  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  startTask(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.housekeepingService.startTask(id, user.tenantId);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  completeTask(
    @Param('id') id: string,
    @Body('completionNotes') completionNotes: string,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.housekeepingService.completeTask(id, user.tenantId, completionNotes);
  }
}
