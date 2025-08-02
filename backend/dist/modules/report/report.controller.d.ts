import { PrismaService } from '../../repositories/PrismaService';
import { ReportService } from './report.service';
export declare class ReportController {
    private readonly prisma;
    private readonly reportService;
    constructor(prisma: PrismaService, reportService: ReportService);
    test(): Promise<{
        message: string;
    }>;
    getRevenueByMonth(year?: string, startDate?: string, endDate?: string): Promise<{
        month: number;
        monthName: string;
        revenue: number;
        count: number;
    }[]>;
    getMonthlyServiceDistribution(year?: string): Promise<{
        month: number;
        monthName: string;
        serviceTypes: Array<{
            serviceType: string;
            revenue: number;
            count: number;
            proportion: number;
        }>;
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
    getResumoGeral(): Promise<{
        resumo: string;
        dados: {
            receitaTotal: number;
            totalClientes: number;
            totalSessoes: number;
            pagamentosPendentes: number;
            pagamentosAtraso: number;
            crescimentoMensal: number;
        };
    }>;
}
