import {
  Controller,
  Post,
  Get,
  Put,
  Delete,
  Body,
  Param,
  HttpStatus,
  HttpCode,
  NotFoundException,
  Query,
} from '@nestjs/common';
import { PrismaService } from '../../repositories/PrismaService';
import { CreateClientDto } from '../../shared/Client/dto/CreateClientDto';
import { UpdateClientDto } from '../../shared/Client/dto/UpdateClientDto';
import { AddressService } from '../../shared/services/address.service';

@Controller('clients')
export class ClientController {
  constructor(
    private readonly prisma: PrismaService,
    private readonly addressService: AddressService,
  ) {}

  @Get()
  async findAllClients(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 10;
    const skip = (pageNum - 1) * limitNum;

    const [clients, total] = await Promise.all([
      this.prisma.client.findMany({
        skip,
        take: limitNum,
        include: {
          sessions: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
          payments: {
            take: 1,
            orderBy: { createdAt: 'desc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.client.count(),
    ]);

    return {
      clients,
      total,
      page: pageNum,
      totalPages: Math.ceil(total / limitNum),
    };
  }

  @Get(':id')
  async findOneClient(@Param('id') id: string) {
    const client = await this.prisma.client.findUnique({
      where: { id },
      include: {
        sessions: {
          include: {
            payments: true,
          },
          orderBy: { createdAt: 'desc' },
        },
        payments: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!client) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }

    return client;
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createClient(@Body() createClientDto: CreateClientDto) {
    return this.prisma.client.create({
      data: createClientDto,
    });
  }

  @Put(':id')
  async updateClient(
    @Param('id') id: string,
    @Body() updateClientDto: UpdateClientDto,
  ) {
    try {
      return await this.prisma.client.update({
        where: { id },
        data: updateClientDto,
      });
    } catch (error) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeClient(@Param('id') id: string) {
    await this.prisma.payment.deleteMany({ where: { clientId: id } });
    await this.prisma.session.deleteMany({ where: { clientId: id } });

    const result = await this.prisma.client.delete({
      where: { id },
    });

    if (!result) {
      throw new NotFoundException(`Client with ID ${id} not found`);
    }
  }

  @Delete()
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeAllClients() {
    await this.prisma.payment.deleteMany();
    await this.prisma.session.deleteMany();
    await this.prisma.client.deleteMany();

    return { message: 'All clients deleted successfully' };
  }

  @Get('address/:zipCode')
  async getAddressByZipCode(@Param('zipCode') zipCode: string) {
    try {
      const addressData =
        await this.addressService.getAddressByZipCode(zipCode);

      if (!addressData) {
        throw new NotFoundException('CEP não encontrado');
      }

      return {
        success: true,
        data: addressData,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Erro ao buscar CEP',
      };
    }
  }
}
