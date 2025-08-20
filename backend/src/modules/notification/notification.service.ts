import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';
import {
  CreateNotificationDto,
  UpdateNotificationDto,
} from './dto/notification.dto';

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  async create(createNotificationDto: CreateNotificationDto) {
    return this.prisma.notification.create({
      data: {
        type: createNotificationDto.type,
        status: 'PENDING',
        content: createNotificationDto.content,
        subject: createNotificationDto.subject || null,
        templateId: createNotificationDto.templateId || null,
        clientId: createNotificationDto.clientId,
        sessionId: createNotificationDto.sessionId || null,
        scheduledAt: createNotificationDto.scheduledAt
          ? new Date(createNotificationDto.scheduledAt)
          : null,
      },
      include: {
        client: true,
        session: true,
        template: true,
      },
    });
  }

  async findAll(filters?: {
    clientId?: string;
    sessionId?: string;
    type?: string;
    status?: string;
  }) {
    return this.prisma.notification.findMany({
      where: filters,
      include: {
        client: true,
        session: true,
        template: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.notification.findUnique({
      where: { id },
      include: {
        client: true,
        session: true,
        template: true,
      },
    });
  }

  async update(id: string, updateNotificationDto: UpdateNotificationDto) {
    return this.prisma.notification.update({
      where: { id },
      data: updateNotificationDto,
      include: {
        client: true,
        session: true,
        template: true,
      },
    });
  }

  async remove(id: string) {
    return this.prisma.notification.delete({
      where: { id },
    });
  }

  async getPendingNotifications() {
    return this.prisma.notification.findMany({
      where: {
        status: 'PENDING',
        scheduledAt: {
          lte: new Date(),
        },
      },
      include: {
        client: true,
        session: true,
        template: true,
      },
    });
  }

  async markAsSent(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: {
        status: 'SENT',
        sentAt: new Date(),
      },
    });
  }

  async markAsFailed(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: {
        status: 'FAILED',
      },
    });
  }

  async getNotificationStats() {
    const [total, pending, sent, failed] = await Promise.all([
      this.prisma.notification.count(),
      this.prisma.notification.count({ where: { status: 'PENDING' } }),
      this.prisma.notification.count({ where: { status: 'SENT' } }),
      this.prisma.notification.count({ where: { status: 'FAILED' } }),
    ]);

    return {
      total,
      pending,
      sent,
      failed,
      successRate: total > 0 ? (sent / total) * 100 : 0,
    };
  }
}
