import { PrismaService } from '../../repositories/PrismaService';
export declare class ReportService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    generateFinancialReport(startDate: Date, endDate: Date): Promise<{
        summary: {
            totalReceived: number;
            totalPending: number;
            totalCancelled: number;
            totalRefunded: number;
            count: number;
        };
        payments: {
            id: string;
            amount: number;
            status: string;
            method: string;
            dueDate: Date;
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
            createdAt: Date;
        }[];
    }>;
    generateClientReport(): Promise<{
        id: string;
        name: string;
        email: string;
        phone: string;
        totalSessions: number;
        completedSessions: number;
        totalRevenue: number;
        averageSessionValue: number;
        lastSession: Date;
    }[]>;
    generateServiceReport(): Promise<{
        serviceType: string;
        totalSessions: number;
        completedSessions: number;
        totalRevenue: number;
        averageRevenue: number;
        averageDuration: number;
        uniqueClients: number;
        completionRate: number;
    }[]>;
}
