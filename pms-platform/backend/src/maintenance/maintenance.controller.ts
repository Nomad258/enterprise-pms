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
import { MaintenanceService } from './maintenance.service';
import { CreateMaintenanceRequestDto } from './dto/create-maintenance-request.dto';
import { UpdateMaintenanceRequestDto } from './dto/update-maintenance-request.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('maintenance')
@UseGuards(JwtAuthGuard)
export class MaintenanceController {
  constructor(private readonly maintenanceService: MaintenanceService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Body() createDto: CreateMaintenanceRequestDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.maintenanceService.create(createDto, user.tenantId);
  }

  @Get()
  findAll(
    @CurrentUser() user: CurrentUserPayload,
    @Query('propertyId') propertyId?: string,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('category') category?: string,
    @Query('unitId') unitId?: string,
  ) {
    return this.maintenanceService.findAll(user.tenantId, {
      propertyId,
      status,
      priority,
      category,
      unitId,
    });
  }

  @Get('dashboard')
  getDashboard(
    @CurrentUser() user: CurrentUserPayload,
    @Query('propertyId') propertyId?: string,
  ) {
    return this.maintenanceService.getDashboard(user.tenantId, propertyId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.maintenanceService.findOne(id, user.tenantId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateDto: UpdateMaintenanceRequestDto,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.maintenanceService.update(id, updateDto, user.tenantId);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  delete(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.maintenanceService.delete(id, user.tenantId);
  }

  @Post(':id/assign')
  @HttpCode(HttpStatus.OK)
  assignRequest(
    @Param('id') id: string,
    @Body('assignedTo') assignedTo: string,
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.maintenanceService.assignRequest(id, assignedTo, user.tenantId);
  }

  @Post(':id/start')
  @HttpCode(HttpStatus.OK)
  startWork(@Param('id') id: string, @CurrentUser() user: CurrentUserPayload) {
    return this.maintenanceService.startWork(id, user.tenantId);
  }

  @Post(':id/complete')
  @HttpCode(HttpStatus.OK)
  completeWork(
    @Param('id') id: string,
    @Body() completionData: { completionNotes?: string; actualCost?: number },
    @CurrentUser() user: CurrentUserPayload,
  ) {
    return this.maintenanceService.completeWork(id, user.tenantId, completionData);
  }
}
