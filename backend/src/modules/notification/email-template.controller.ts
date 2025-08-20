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
import { EmailTemplateService } from './email-template.service';
import {
  CreateEmailTemplateDto,
  UpdateEmailTemplateDto,
} from './dto/email-template.dto';

@Controller('email-templates')
export class EmailTemplateController {
  constructor(private readonly emailTemplateService: EmailTemplateService) {}

  @Post()
  create(@Body() createEmailTemplateDto: CreateEmailTemplateDto) {
    return this.emailTemplateService.create(createEmailTemplateDto);
  }

  @Get()
  findAll(@Query('type') type?: string, @Query('isActive') isActive?: boolean) {
    return this.emailTemplateService.findAll({
      type,
      isActive,
    });
  }

  @Get('types')
  getTemplateTypes() {
    return {
      types: [
        { value: 'PRE_SESSION', label: 'Pré-Sessão' },
        { value: 'POST_SESSION', label: 'Pós-Sessão' },
        { value: 'REMINDER', label: 'Lembrete' },
        { value: 'CONGRATULATIONS', label: 'Felicitações' },
      ],
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.emailTemplateService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() updateEmailTemplateDto: UpdateEmailTemplateDto,
  ) {
    return this.emailTemplateService.update(id, updateEmailTemplateDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.emailTemplateService.remove(id);
  }

  @Post(':id/render')
  renderTemplate(
    @Param('id') id: string,
    @Body() variables: Record<string, any>,
  ) {
    return this.emailTemplateService.renderTemplate(id, variables);
  }
}
