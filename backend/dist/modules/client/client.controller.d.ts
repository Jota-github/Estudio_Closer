import { PrismaService } from '../../repositories/PrismaService';
import { CreateClientDto } from '../../shared/Client/dto/CreateClientDto';
export declare class ClientController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createClient(createClientDto: CreateClientDto): Promise<{
        name: {
            firstName: string;
            lastName: string;
        };
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
        };
        firstName: string;
        lastName: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        email: string;
        phone: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    findAllClients(page?: string, limit?: string): Promise<{
        clients: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
            sessions: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                date: Date;
                duration: number;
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
                dueDate: Date;
                sessionId: string;
            }[];
            firstName: string;
            lastName: string;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            email: string;
            phone: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getClientsQuantity(): Promise<{
        quantity: number;
    }>;
    getNewClientsThisMonth(): Promise<{
        quantity: number;
    }>;
    getClientsWithOwingMoney(): Promise<{
        name: {
            firstName: string;
            lastName: string;
        };
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
        };
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date;
            sessionId: string;
        }[];
        firstName: string;
        lastName: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        email: string;
        phone: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }[]>;
    findOneClient(id: string): Promise<{
        name: {
            firstName: string;
            lastName: string;
        };
        address: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
        };
        sessions: ({
            payment: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                clientId: string;
                amount: number;
                currency: string;
                method: string;
                dueDate: Date;
                sessionId: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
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
            dueDate: Date;
            sessionId: string;
        }[];
        firstName: string;
        lastName: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        email: string;
        phone: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    getClientSessions(id: string): Promise<({
        payment: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date;
            sessionId: string;
        };
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        date: Date;
        duration: number;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    })[]>;
    removeClient(id: string): Promise<{
        firstName: string;
        lastName: string;
        street: string;
        city: string;
        state: string;
        zipCode: string;
        email: string;
        phone: string;
        id: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    removeAllClients(): Promise<{
        message: string;
    }>;
}
