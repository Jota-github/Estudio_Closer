import { PrismaService } from '../../repositories/PrismaService';
import { CreateClientDto } from '../../shared/Client/dto/CreateClientDto';
import { UpdateClientDto } from '../../shared/Client/dto/UpdateClientDto';
export declare class ClientController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAllClients(page?: string, limit?: string): Promise<{
        clients: any;
        total: any;
        page: number;
        totalPages: number;
    }>;
    findOneClient(id: string): Promise<any>;
    createClient(createClientDto: CreateClientDto): Promise<any>;
    updateClient(id: string, updateClientDto: UpdateClientDto): Promise<any>;
    removeClient(id: string): Promise<void>;
    removeAllClients(): Promise<{
        message: string;
    }>;
}
