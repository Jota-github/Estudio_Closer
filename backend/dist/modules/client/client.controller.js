"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientController = void 0;
const common_1 = require("@nestjs/common");
const PrismaService_1 = require("../../repositories/PrismaService");
const CreateClientDto_1 = require("../../shared/Client/dto/CreateClientDto");
const UpdateClientDto_1 = require("../../shared/Client/dto/UpdateClientDto");
let ClientController = class ClientController {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAllClients(page, limit) {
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
                        orderBy: { createdAt: 'desc' }
                    },
                    payments: {
                        take: 1,
                        orderBy: { createdAt: 'desc' }
                    }
                },
                orderBy: { createdAt: 'desc' }
            }),
            this.prisma.client.count()
        ]);
        return {
            clients,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum)
        };
    }
    async findOneClient(id) {
        const client = await this.prisma.client.findUnique({
            where: { id },
            include: {
                sessions: {
                    include: {
                        payments: true
                    },
                    orderBy: { createdAt: 'desc' }
                },
                payments: {
                    orderBy: { createdAt: 'desc' }
                }
            }
        });
        if (!client) {
            throw new common_1.NotFoundException(`Client with ID ${id} not found`);
        }
        return client;
    }
    async createClient(createClientDto) {
        return this.prisma.client.create({
            data: createClientDto,
        });
    }
    async updateClient(id, updateClientDto) {
        try {
            return await this.prisma.client.update({
                where: { id },
                data: updateClientDto,
            });
        }
        catch (error) {
            throw new common_1.NotFoundException(`Client with ID ${id} not found`);
        }
    }
    async removeClient(id) {
        await this.prisma.payment.deleteMany({ where: { clientId: id } });
        await this.prisma.session.deleteMany({ where: { clientId: id } });
        const result = await this.prisma.client.delete({
            where: { id }
        });
        if (!result) {
            throw new common_1.NotFoundException(`Client with ID ${id} not found`);
        }
    }
    async removeAllClients() {
        await this.prisma.payment.deleteMany();
        await this.prisma.session.deleteMany();
        await this.prisma.client.deleteMany();
        return { message: 'All clients deleted successfully' };
    }
};
exports.ClientController = ClientController;
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, common_1.Query)('page')),
    __param(1, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "findAllClients", null);
__decorate([
    (0, common_1.Get)(":id"),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "findOneClient", null);
__decorate([
    (0, common_1.Post)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.CREATED),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateClientDto_1.CreateClientDto]),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "createClient", null);
__decorate([
    (0, common_1.Put)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateClientDto_1.UpdateClientDto]),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "updateClient", null);
__decorate([
    (0, common_1.Delete)(":id"),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)("id")),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "removeClient", null);
__decorate([
    (0, common_1.Delete)(),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ClientController.prototype, "removeAllClients", null);
exports.ClientController = ClientController = __decorate([
    (0, common_1.Controller)("clients"),
    __metadata("design:paramtypes", [PrismaService_1.PrismaService])
], ClientController);
