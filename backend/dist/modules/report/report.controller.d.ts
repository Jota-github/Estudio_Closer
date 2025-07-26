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
    getServiceTypeStats(): Promise<{
        serviceType: string;
        count: number;
        revenue: number;
        averageValue: number;
    }[]>;
    getTopClients(limit?: string): Promise<any>;
    getSystemMetrics(): Promise<{
        totalClients: any;
        totalSessions: any;
        totalRevenue: any;
        pendingPayments: any;
        overduePayments: any;
        recentSessions: any;
        monthlyGrowth: number;
        averageSessionValue: number;
    }>;
    getResumoGeral(): Promise<{
        resumo: string;
        dados: {
            receitaTotal: any;
            totalClientes: any;
            totalSessoes: any;
            pagamentosPendentes: any;
            pagamentosAtraso: any;
            crescimentoMensal: number;
        };
    }>;
}
