import { PrismaService } from '../../repositories/PrismaService';
export declare class InvoiceService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    getInvoiceStatistics(): Promise<{
        pending: {
            amount: number;
            count: number;
        };
        paid: {
            amount: number;
            count: number;
        };
        overdue: {
            amount: number;
            count: number;
        };
        cancelled: {
            amount: number;
            count: number;
        };
    }>;
    getMonthlyRevenue(year?: number): Promise<{
        month: number;
        revenue: number;
        count: number;
    }[]>;
}
