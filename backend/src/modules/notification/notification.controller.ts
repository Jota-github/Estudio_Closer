import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import {
  CreateNotificationDto,
  UpdateNotificationDto,
} from './dto/notification.dto';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post()
  create(@Body() createNotificationDto: CreateNotificationDto) {
    return this.notificationService.create(createNotificationDto);
  }

  @Get()
  findAll(
    @Query('clientId') clientId?: string,
    @Query('sessionId') sessionId?: string,
    @Query('type') type?: string,
    @Query('status') status?: string,
  ) {
    return this.notificationService.findAll({
      clientId,
      sessionId,
      type,
      status,
    });
  }

  @Get('stats')
  getStats() {
    return this.notificationService.getNotificationStats();
  }

  @Get('pending')
  getPendingNotifications() {
    return this.notificationService.getPendingNotifications();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.notificationService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateNotificationDto: UpdateNotificationDto,
  ) {
    return this.notificationService.update(id, updateNotificationDto);
  }

  @Patch(':id/sent')
  markAsSent(@Param('id') id: string) {
    return this.notificationService.markAsSent(id);
  }

  @Patch(':id/failed')
  markAsFailed(@Param('id') id: string) {
    return this.notificationService.markAsFailed(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.notificationService.remove(id);
  }
}
