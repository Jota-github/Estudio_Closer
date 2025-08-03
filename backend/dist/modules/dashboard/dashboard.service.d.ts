import { IClientRepository } from '../../repositories/IClientRepository';
import { ISessionRepository } from '../../repositories/ISessionRepository';
import { PrismaService } from '../../repositories/PrismaService';
export declare class DashboardService {
    private readonly clientRepository;
    private readonly sessionRepository;
    private readonly prisma;
    constructor(clientRepository: IClientRepository, sessionRepository: ISessionRepository, prisma: PrismaService);
    getStats(): Promise<{
        totalClients: number;
        newClientsThisMonth: number;
        totalSessions: number;
        sessionsThisMonth: number;
        pendingSessions: number;
        completedSessions: number;
        cancelledSessions: number;
        refundedSessions: number;
        totalRevenue: number;
        pendingAmount: number;
        deliveredPhotos: number;
        pendingPhotos: number;
    }>;
    getRecentClients(): Promise<({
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
    })[]>;
    getPendingPayments(): Promise<({
        client: {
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
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        };
    } & {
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
    })[]>;
    getUpcomingSessions(): Promise<({
        client: {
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
    })[]>;
}
