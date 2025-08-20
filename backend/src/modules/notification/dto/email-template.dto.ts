import { IsString, IsOptional, IsBoolean, IsEnum } from 'class-validator';

export enum EmailTemplateType {
  PRE_SESSION = 'PRE_SESSION',
  POST_SESSION = 'POST_SESSION',
  REMINDER = 'REMINDER',
  CONGRATULATIONS = 'CONGRATULATIONS',
}

export class CreateEmailTemplateDto {
  @IsString()
  name: string;

  @IsString()
  subject: string;

  @IsString()
  content: string;

  @IsOptional()
  variables?: Record<string, any>;

  @IsEnum(EmailTemplateType)
  type: EmailTemplateType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class UpdateEmailTemplateDto {
  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  subject?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  variables?: Record<string, any>;

  @IsOptional()
  @IsEnum(EmailTemplateType)
  type?: EmailTemplateType;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
