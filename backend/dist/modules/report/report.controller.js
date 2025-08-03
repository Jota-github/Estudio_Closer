"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportController = void 0;
const common_1 = require("@nestjs/common");
const PrismaService_1 = require("../../repositories/PrismaService");
const report_service_1 = require("./report.service");
let ReportController = class ReportController {
    constructor(prisma, reportService) {
        this.prisma = prisma;
        this.reportService = reportService;
    }
    async test() {
        return { message: "Report controller is working!" };
    }
    async getRevenueByMonth(year, startDate, endDate) {
        const currentYear = year ? parseInt(year) : new Date().getFullYear();
        let dateFilter = {
            gte: new Date(`${currentYear}-01-01`),
            lte: new Date(`${currentYear}-12-31`)
        };
        if (startDate && endDate) {
            dateFilter = {
                gte: new Date(startDate),
                lte: new Date(endDate)
            };
        }
        const payments = await this.prisma.payment.findMany({
            where: {
                status: 'COMPLETED',
                createdAt: dateFilter
            },
            select: {
                amount: true,
                createdAt: true
            }
        });
        const monthNames = [
            'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
        ];
        const monthlyData = Array.from({ length: 12 }, (_, index) => ({
            month: index + 1,
            monthName: monthNames[index],
            revenue: 0,
            count: 0
        }));
        payments.forEach(payment => {
            const month = payment.createdAt.getMonth();
            monthlyData[month].revenue += payment.amount;
            monthlyData[month].count += 1;
        });
        return monthlyData;
    }
    async getMonthlyServiceDistribution(year) {
        const currentYear = year ? parseInt(year) : new Date().getFullYear();
        console.log('Buscando dados para ano:', currentYear);
        const sessions = await this.prisma.session.findMany({
            where: {
                payments: {
                    some: {
                        status: 'COMPLETED',
                        createdAt: {
                            gte: new Date(`${currentYear}-01-01`),
                            lte: new Date(`${currentYear}-12-31`)
                        }
                    }
                }
            },
            include: {
                payments: true
            }
        });
        console.log('Sessões encontradas:', sessions.length);
        const monthNames = [
            'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
        ];
        const monthlyData = Array.from({ length: 12 }, (_, index) => ({
            month: index + 1,
            monthName: monthNames[index],
            serviceTypes: []
        }));
        const monthlyServiceStats = {};
        sessions.forEach(session => {
            const completedPayments = session.payments.filter(p => p.status === 'COMPLETED');
            completedPayments.forEach(payment => {
                const month = payment.createdAt.getMonth();
                const serviceType = session.serviceType;
                if (!monthlyServiceStats[month]) {
                    monthlyServiceStats[month] = {};
                }
                if (!monthlyServiceStats[month][serviceType]) {
                    monthlyServiceStats[month][serviceType] = { revenue: 0, count: 0 };
                }
                monthlyServiceStats[month][serviceType].revenue += payment.amount;
                monthlyServiceStats[month][serviceType].count += 1;
            });
        });
        monthlyData.forEach((monthData, monthIndex) => {
            const monthStats = monthlyServiceStats[monthIndex] || {};
            const totalRevenue = Object.values(monthStats).reduce((sum, stats) => sum + stats.revenue, 0);
            monthData.serviceTypes = Object.entries(monthStats).map(([serviceType, stats]) => ({
                serviceType,
                revenue: stats.revenue,
                count: stats.count,
                proportion: totalRevenue > 0 ? (stats.revenue / totalRevenue) * 100 : 0
            }));
        });
        console.log('Dados finais retornados:', monthlyData);
        return monthlyData;
    }
    async getServiceTypeStats() {
        const sessions = await this.prisma.session.findMany({
            include: {
                payments: true
            }
        });
        const serviceStats = {};
        sessions.forEach(session => {
            if (!serviceStats[session.serviceType]) {
                serviceStats[session.serviceType] = { count: 0, revenue: 0 };
            }
            serviceStats[session.serviceType].count += 1;
            const completedPayments = session.payments.filter(p => p.status === 'COMPLETED');
            const totalRevenue = completedPayments.reduce((sum, payment) => sum + payment.amount, 0);
            serviceStats[session.serviceType].revenue += totalRevenue;
        });
        return Object.entries(serviceStats).map(([serviceType, stats]) => ({
            serviceType,
            count: stats.count,
            revenue: stats.revenue,
            averageValue: stats.count > 0 ? stats.revenue / stats.count : 0
        }));
    }
    async getTopClients(limit) {
        const limitNum = parseInt(limit) || 10;
        const clients = await this.prisma.client.findMany({
            include: {
                sessions: {
                    include: {
                        payments: true
                    }
                }
            }
        });
        const clientStats = clients.map(client => {
            const totalRevenue = client.sessions.reduce((sum, session) => {
                const completedPayments = session.payments.filter(p => p.status === 'COMPLETED');
                return sum + completedPayments.reduce((paymentSum, payment) => paymentSum + payment.amount, 0);
            }, 0);
            const completedSessions = client.sessions.filter(session => session.payments.some(payment => payment.status === 'COMPLETED')).length;
            return {
                id: client.id,
                name: `${client.firstName} ${client.lastName}`,
                email: client.email,
                phone: client.phone,
                totalSessions: client.sessions.length,
                completedSessions,
                totalRevenue,
                averageSessionValue: completedSessions > 0 ? totalRevenue / completedSessions : 0
            };
        });
        return clientStats
            .sort((a, b) => b.totalRevenue - a.totalRevenue)
            .slice(0, limitNum);
    }
    async getSystemMetrics() {
        const [totalClients, totalSessions, totalRevenue, pendingPayments, overduePayments, recentSessions] = await Promise.all([
            this.prisma.client.count(),
            this.prisma.session.count(),
            this.prisma.payment.aggregate({
                where: { status: 'COMPLETED' },
                _sum: { amount: true }
            }),
            this.prisma.payment.count({
                where: { status: 'PENDING' }
            }),
            this.prisma.payment.count({
                where: {
                    status: 'PENDING',
                    dueDate: { lt: new Date() }
                }
            }),
            this.prisma.session.count({
                where: {
                    createdAt: {
                        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
                    }
                }
            })
        ]);
        const lastMonthStart = new Date();
        lastMonthStart.setMonth(lastMonthStart.getMonth() - 1);
        lastMonthStart.setDate(1);
        const currentMonthStart = new Date();
        currentMonthStart.setDate(1);
        const [lastMonthRevenue, currentMonthRevenue] = await Promise.all([
            this.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: {
                        gte: lastMonthStart,
                        lt: currentMonthStart
                    }
                },
                _sum: { amount: true }
            }),
            this.prisma.payment.aggregate({
                where: {
                    status: 'COMPLETED',
                    createdAt: {
                        gte: currentMonthStart
                    }
                },
                _sum: { amount: true }
            })
        ]);
        const lastMonthTotal = lastMonthRevenue._sum.amount || 0;
        const currentMonthTotal = currentMonthRevenue._sum.amount || 0;
        const monthlyGrowth = lastMonthTotal > 0
            ? ((currentMonthTotal - lastMonthTotal) / lastMonthTotal) * 100
            : 0;
        return {
            totalClients,
            totalSessions,
            totalRevenue: totalRevenue._sum.amount || 0,
            pendingPayments,
            overduePayments,
            recentSessions,
            monthlyGrowth: Number(monthlyGrowth.toFixed(2)),
            averageSessionValue: totalSessions > 0
                ? (totalRevenue._sum.amount || 0) / totalSessions
                : 0
        };
    }
    async getResumoGeral() {
        try {
            const [revenueData, serviceTypeData, topClients, metrics] = await Promise.all([
                this.getRevenueByMonth(),
                this.getServiceTypeStats(),
                this.getTopClients('5'),
                this.getSystemMetrics()
            ]);
            const receitaTotalAno = revenueData.reduce((total, item) => total + item.revenue, 0);
            const mesMaiorReceita = revenueData.reduce((max, item) => item.revenue > max.revenue ? item : max, revenueData[0]);
            const servicoMaisPopular = serviceTypeData.reduce((max, item) => item.count > max.count ? item : max, serviceTypeData[0]);
            const resumo = `RELATÓRIO GERAL - ESTÚDIO CLOSER

📊 RESUMO EXECUTIVO
O Estúdio Closer possui atualmente ${metrics.totalClients} clientes cadastrados e realizou ${metrics.totalSessions} sessões fotográficas.

💰 PERFORMANCE FINANCEIRA
• Receita total: R$ ${metrics.totalRevenue.toLocaleString('pt-BR')}
• Receita do ano atual: R$ ${receitaTotalAno.toLocaleString('pt-BR')}
• Valor médio por sessão: R$ ${metrics.averageSessionValue.toLocaleString('pt-BR')}
• Crescimento mensal: ${metrics.monthlyGrowth}%

📅 ATIVIDADE RECENTE
• Sessões nos últimos 30 dias: ${metrics.recentSessions}
• Mês com maior receita: ${mesMaiorReceita.monthName} (R$ ${mesMaiorReceita.revenue.toLocaleString('pt-BR')})
• Serviço mais popular: ${servicoMaisPopular.serviceType} (${servicoMaisPopular.count} sessões)

⚠️ ATENÇÃO NECESSÁRIA
• Pagamentos pendentes: ${metrics.pendingPayments}
• Pagamentos em atraso: ${metrics.overduePayments}

📸 SERVIÇOS REALIZADOS
${serviceTypeData.map(service => `• ${service.serviceType}: ${service.count} sessões, R$ ${service.revenue.toLocaleString('pt-BR')}`).join('\n')}

Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`;
            return {
                resumo,
                dados: {
                    receitaTotal: metrics.totalRevenue,
                    totalClientes: metrics.totalClients,
                    totalSessoes: metrics.totalSessions,
                    pagamentosPendentes: metrics.pendingPayments,
                    pagamentosAtraso: metrics.overduePayments,
                    crescimentoMensal: metrics.monthlyGrowth
                }
            };
        }
        catch (error) {
            console.error('Erro ao gerar resumo:', error);
            throw error;
        }
    }
};
exports.ReportController = ReportController;
__decorate([
    (0, common_1.Get)("test"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "test", null);
__decorate([
    (0, common_1.Get)("revenue-by-month"),
    __param(0, (0, common_1.Query)('year')),
    __param(1, (0, common_1.Query)('startDate')),
    __param(2, (0, common_1.Query)('endDate')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getRevenueByMonth", null);
__decorate([
    (0, common_1.Get)("monthly-service-distribution"),
    __param(0, (0, common_1.Query)('year')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getMonthlyServiceDistribution", null);
__decorate([
    (0, common_1.Get)("service-type-stats"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getServiceTypeStats", null);
__decorate([
    (0, common_1.Get)("top-clients"),
    __param(0, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getTopClients", null);
__decorate([
    (0, common_1.Get)("system-metrics"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getSystemMetrics", null);
__decorate([
    (0, common_1.Get)("resumo"),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportController.prototype, "getResumoGeral", null);
exports.ReportController = ReportController = __decorate([
    (0, common_1.Controller)("reports"),
    __metadata("design:paramtypes", [PrismaService_1.PrismaService,
        report_service_1.ReportService])
], ReportController);
