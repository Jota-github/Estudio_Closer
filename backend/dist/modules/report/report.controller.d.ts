import { PrismaService } from '../../repositories/PrismaService';
import { Response } from 'express';
export declare class ReportController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getRevenueByMonth(year?: string, startDate?: string, endDate?: string): Promise<{
        month: number;
        monthName: string;
        revenue: number;
        count: number;
    }[]>;
    getServiceTypeStats(): Promise<{
        serviceType: string;
        count: number;
        revenue: number;
        averageValue: number;
    }[]>;
    getTopClients(limit?: string): Promise<{
        id: string;
        name: string;
        email: string;
        phone: string;
        totalSessions: number;
        completedSessions: number;
        totalRevenue: number;
        averageSessionValue: number;
    }[]>;
    getSystemMetrics(): Promise<{
        totalClients: number;
        totalSessions: number;
        totalRevenue: number;
        pendingPayments: number;
        overduePayments: number;
        recentSessions: number;
        monthlyGrowth: number;
        averageSessionValue: number;
    }>;
    exportReportToPdf({ reportType, params }: {
        reportType: string;
        params: any;
    }, res: Response): Promise<void>;
    exportReportToExcel({ reportType, params }: {
        reportType: string;
        params: any;
    }, res: Response): Promise<void>;
}
