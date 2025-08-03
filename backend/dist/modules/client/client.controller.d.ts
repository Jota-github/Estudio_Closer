import { PrismaService } from '../../repositories/PrismaService';
import { CreateClientDto } from '../../shared/Client/dto/CreateClientDto';
import { UpdateClientDto } from '../../shared/Client/dto/UpdateClientDto';
export declare class ClientController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAllClients(page?: string, limit?: string): Promise<{
        clients: ({
            sessions: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                serviceType: string;
                photoDeliveryStatus: string;
                clientId: string;
            }[];
            payments: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                clientId: string;
                amount: number;
                currency: string;
                method: string;
                dueDate: Date | null;
                sessionId: string | null;
            }[];
        } & {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOneClient(id: string): Promise<{
        sessions: ({
            payments: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                clientId: string;
                amount: number;
                currency: string;
                method: string;
                dueDate: Date | null;
                sessionId: string | null;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        })[];
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date | null;
            sessionId: string | null;
        }[];
    } & {
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        instagram: string | null;
        photoUrl: string | null;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    createClient(createClientDto: CreateClientDto): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        instagram: string | null;
        photoUrl: string | null;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateClient(id: string, updateClientDto: UpdateClientDto): Promise<{
        firstName: string;
        lastName: string;
        email: string;
        phone: string;
        instagram: string | null;
        photoUrl: string | null;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    removeClient(id: string): Promise<void>;
    removeAllClients(): Promise<{
        message: string;
    }>;
}
