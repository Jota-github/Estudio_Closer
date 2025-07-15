import { PrismaService } from '../../repositories/PrismaService';
export declare class DashboardController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getDashboardStats(): Promise<{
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
    } & {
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
    })[]>;
    getPendingPayments(): Promise<({
        client: {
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
        };
        session: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            date: Date;
            duration: number;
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
        dueDate: Date;
        sessionId: string;
    })[]>;
    getUpcomingSessions(): Promise<({
        client: {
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
        };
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
    private getNewClientsThisMonth;
    private getSessionsThisMonth;
    private getTotalRevenue;
    private getPendingAmount;
}
