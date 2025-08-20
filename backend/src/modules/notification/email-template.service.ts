import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
} from './dto/email-template.dto';

@Injectable()
export class EmailTemplateService {
  constructor(private prisma: PrismaService) {}

  async create(createEmailTemplateDto: CreateEmailTemplateDto) {
    return this.prisma.emailTemplate.create({
      data: createEmailTemplateDto,
    });
  }

  async findAll(filters?: { type?: string; isActive?: boolean }) {
    return this.prisma.emailTemplate.findMany({
      where: filters,
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.emailTemplate.findUnique({
      where: { id },
    });
  }

  async update(id: string, updateEmailTemplateDto: UpdateEmailTemplateDto) {
    return this.prisma.emailTemplate.update({
      where: { id },
      data: updateEmailTemplateDto,
    });
  }

  async remove(id: string) {
    return this.prisma.emailTemplate.delete({
      where: { id },
    });
  }

  async renderTemplate(templateId: string, variables: Record<string, any>) {
    const template = await this.findOne(templateId);
    if (!template) {
      throw new Error('Template not found');
    }

    let renderedContent = template.content;
    let renderedSubject = template.subject;

    // Replace variables in content and subject
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      renderedContent = renderedContent.replace(regex, String(value));
      renderedSubject = renderedSubject.replace(regex, String(value));
    });

    return {
      subject: renderedSubject,
      content: renderedContent,
    };
  }

  async getTemplatesByType(type: string) {
    return this.prisma.emailTemplate.findMany({
      where: {
        type,
        isActive: true,
      },
    });
  }
}
