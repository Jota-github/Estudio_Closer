import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { Button } from "../components/ui/button"
import { ScrollHeader } from "../components/scroll-header"
import { Input } from "../components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { BarChart, TrendingUp, DollarSign, Camera, Users, FileText, Download, AlertTriangle, CheckCircle, XCircle } from "lucide-react"
import { formatCurrency, getServiceTypeLabel } from "../utils/helpers"
import { ApiService } from "../services/api"
import { StatsCard } from "../components/StatsCard"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { PageHeader } from "../components/PageHeader"
import { PageFooter } from "../components/PageFooter"
import { FilterBar } from "../components/FilterBar"
import { ServiceType } from "../types"
import { ServiceTypeDonutChart } from "../components/ServiceTypeDonutChart"
import { SystemHeader } from "../components/SystemHeader"

interface RevenueData {
  month: number;
  monthName: string;
  revenue: number;
  count: number;
}

interface ServiceTypeData {
  serviceType: string;
  count: number;
  revenue: number;
  averageValue: number;
}

interface ClientData {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalSessions: number;
  completedSessions: number;
  totalRevenue: number;
  averageSessionValue: number;
}

interface SystemMetrics {
  totalClients: number;
  totalSessions: number;
  totalRevenue: number;
  pendingPayments: number;
  overduePayments: number;
  recentSessions: number;
  monthlyGrowth: number;
  averageSessionValue: number;
}

const RelatoriosPage: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState('year');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  // Dados para relatórios
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [serviceTypeData, setServiceTypeData] = useState<ServiceTypeData[]>([]);
  const [monthlyDistributionData, setMonthlyDistributionData] = useState<any[]>([]);
  const [topClients, setTopClients] = useState<ClientData[]>([]);
  const [metrics, setMetrics] = useState<SystemMetrics>({
    totalClients: 0,
    totalSessions: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    overduePayments: 0,
    recentSessions: 0,
    monthlyGrowth: 0,
    averageSessionValue: 0
  });

  // Mapeamento de cores para tipos de serviço (hex para gráficos)
  const getServiceTypeColor = (serviceType: string): string => {
    const colorMap: { [key: string]: string } = {
      [ServiceType.ENSAIO_FAMILIA]: 'rgba(59, 130, 246, 0.9)', // Azul mais vibrante
      [ServiceType.ENSAIO_GESTANTE]: 'rgba(236, 72, 153, 0.9)', // Rosa mais vibrante
      [ServiceType.ENSAIO_INFANTIL]: 'rgba(245, 158, 11, 0.9)', // Amarelo mais vibrante
      [ServiceType.ENSAIO_FEMININO]: 'rgba(147, 51, 234, 0.9)', // Roxo mais vibrante
      [ServiceType.CASAL]: 'rgba(239, 68, 68, 0.9)', // Vermelho mais vibrante
      [ServiceType.CASAMENTO]: 'rgba(34, 197, 94, 0.9)', // Verde mais vibrante
      [ServiceType.BOOK]: 'rgba(99, 102, 241, 0.9)', // Índigo mais vibrante
      [ServiceType.NEWBORN]: 'rgba(249, 115, 22, 0.9)', // Laranja mais vibrante
      [ServiceType.EVENTO]: 'rgba(20, 184, 166, 0.9)', // Teal mais vibrante
      [ServiceType.FORMATURA]: 'rgba(6, 182, 212, 0.9)', // Ciano mais vibrante
      [ServiceType.ANIVERSARIO]: 'rgba(244, 63, 94, 0.9)', // Rose mais vibrante
      [ServiceType.DIA_DAS_MAES]: 'rgba(16, 185, 129, 0.9)', // Esmeralda mais vibrante
      [ServiceType.SMASH_THE_CAKE]: 'rgba(245, 158, 11, 0.9)', // Âmbar mais vibrante
      [ServiceType.PARTO]: 'rgba(139, 92, 246, 0.9)', // Violeta mais vibrante
      [ServiceType.ACOMPANHAMENTO]: 'rgba(107, 114, 128, 0.9)', // Cinza mais vibrante
      [ServiceType.INSTITUCIONAL]: 'rgba(71, 85, 105, 0.9)', // Slate mais vibrante
      [ServiceType.MEMORIAS_POLAROID]: 'rgba(217, 70, 239, 0.9)' // Fuchsia mais vibrante
    };
    return colorMap[serviceType] || 'rgba(156, 163, 175, 0.9)'; // Cinza mais vibrante como fallback
  };

  // Mapeamento de cores para CSS classes (para elementos UI)
  const getServiceTypeCssClass = (serviceType: string): string => {
    const colorMap: { [key: string]: string } = {
      [ServiceType.ENSAIO_FAMILIA]: 'bg-blue-200',
      [ServiceType.ENSAIO_GESTANTE]: 'bg-pink-200',
      [ServiceType.ENSAIO_INFANTIL]: 'bg-yellow-200',
      [ServiceType.ENSAIO_FEMININO]: 'bg-purple-200',
      [ServiceType.CASAL]: 'bg-red-200',
      [ServiceType.CASAMENTO]: 'bg-green-200',
      [ServiceType.BOOK]: 'bg-indigo-200',
      [ServiceType.NEWBORN]: 'bg-orange-200',
      [ServiceType.EVENTO]: 'bg-teal-200',
      [ServiceType.FORMATURA]: 'bg-cyan-200',
      [ServiceType.ANIVERSARIO]: 'bg-rose-200',
      [ServiceType.DIA_DAS_MAES]: 'bg-emerald-200',
      [ServiceType.SMASH_THE_CAKE]: 'bg-amber-200',
      [ServiceType.PARTO]: 'bg-violet-200',
      [ServiceType.ACOMPANHAMENTO]: 'bg-gray-200',
      [ServiceType.INSTITUCIONAL]: 'bg-slate-200',
      [ServiceType.MEMORIAS_POLAROID]: 'bg-fuchsia-200'
    };
    return colorMap[serviceType] || 'bg-gray-200';
  };
  

  // Calcular percentual de receita por tipo de serviço
  const calculateServiceTypePercentages = () => {
    if (!serviceTypeData || serviceTypeData.length === 0) return [];
    
    const totalRevenue = serviceTypeData.reduce((sum: number, service: ServiceTypeData) => sum + service.revenue, 0);
    
    return serviceTypeData.map((service: ServiceTypeData) => ({
      ...service,
      percentage: totalRevenue > 0 ? (service.revenue / totalRevenue) * 100 : 0,
      color: getServiceTypeColor(service.serviceType)
    }));
  };

  useEffect(() => {
    fetchReportsData();
  }, [periodFilter, dateFrom, dateTo]);

  // Sempre atualizar dados quando a página for carregada
  useEffect(() => {
    fetchReportsData();
  }, []);

  const fetchReportsData = async () => {
    try {
      setLoading(true);
      
      // Preparar parâmetros de data
      let yearParam: string | undefined;
      let startDateParam: string | undefined;
      let endDateParam: string | undefined;

      if (periodFilter === 'custom' && dateFrom && dateTo) {
        startDateParam = dateFrom;
        endDateParam = dateTo;
      } else {
        yearParam = new Date().getFullYear().toString();
      }

      console.log('Carregando dados dos relatórios com ano:', yearParam);

      // Carregar dados dos relatórios em paralelo
      const [
        revenueResponse,
        serviceStatsResponse,
        monthlyDistributionResponse,
        topClientsResponse,
        systemMetricsResponse
      ] = await Promise.all([
        ApiService.getRevenueByMonth(yearParam ? parseInt(yearParam) : undefined),
        ApiService.getServiceTypeStats(),
        ApiService.getMonthlyServiceDistribution(yearParam ? parseInt(yearParam) : undefined),
        ApiService.getTopClients(10),
        ApiService.getSystemMetrics()
      ]);

      console.log('Dados recebidos:', {
        revenue: revenueResponse,
        serviceStats: serviceStatsResponse,
        monthlyDistribution: monthlyDistributionResponse,
        topClients: topClientsResponse,
        systemMetrics: systemMetricsResponse
      });

      setRevenueData(Array.isArray(revenueResponse) ? revenueResponse : []);
      setServiceTypeData(Array.isArray(serviceStatsResponse) ? serviceStatsResponse : []);
      setMonthlyDistributionData(Array.isArray(monthlyDistributionResponse) ? monthlyDistributionResponse : []);
      setTopClients(Array.isArray(topClientsResponse) ? topClientsResponse : []);
      setMetrics(systemMetricsResponse || {
        totalClients: 0,
        totalSessions: 0,
        totalRevenue: 0,
        pendingPayments: 0,
        overduePayments: 0,
        recentSessions: 0,
        monthlyGrowth: 0,
        averageSessionValue: 0
      });

    } catch (error) {
      console.error('Erro ao carregar dados dos relatórios:', error);
      // Valores padrão em caso de erro
      setRevenueData([]);
      setServiceTypeData([]);
      setMonthlyDistributionData([]);
      setTopClients([]);
    } finally {
      setLoading(false);
    }
  };

  const handleGerarRelatorio = async () => {
    try {
      const response = await ApiService.getResumoRelatorio();
      
      // Criar arquivo de texto com o resumo
      const blob = new Blob([response.resumo], { type: 'text/plain;charset=utf-8' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `relatorio-geral-${new Date().toISOString().split('T')[0]}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('Erro ao gerar relatório. Tente novamente.');
    }
  };

  const maxRevenue = revenueData.length > 0 ? Math.max(...revenueData.map((item: RevenueData) => item.revenue)) : 1;
  const maxSessions = revenueData.length > 0 ? Math.max(...revenueData.map((item: RevenueData) => item.count)) : 1;

  const periodOptions = [
    { value: 'week', label: 'Esta Semana' },
    { value: 'month', label: 'Este Mês' },
    { value: 'quarter', label: 'Este Trimestre' },
    { value: 'year', label: 'Este Ano' },
    { value: 'custom', label: 'Personalizado' }
  ];

  if (loading) {
    return <LoadingSpinner message="Carregando relatórios..." />;
  }

  return (
    <>
      
      <SystemHeader title="Relatórios" subtitle="Análises e estatísticas do negócio" showLogo={false}>
        <div className="painel-conteudo-moderno dark:painel-conteudo-moderno">
          <div className="container-painel">
            <div className="flex items-center justify-between mb-6">
              <Button onClick={handleGerarRelatorio}>
                <FileText className="h-4 w-4 mr-2" />
                Gerar Relatório
              </Button>
            </div>

            {/* Filtros de Período */}
            <FilterBar
              filters={[
                {
                  value: periodFilter,
                  onChange: setPeriodFilter,
                  placeholder: "Período",
                  options: periodOptions
                }
              ]}
            >
              {periodFilter === 'custom' && (
                <>
                  <Input 
                    type="date" 
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="w-[150px]"
                  />
                  <Input 
                    type="date" 
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="w-[150px]"
                  />
                </>
              )}
            </FilterBar>

            {/* Métricas Principais */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-6">
              <StatsCard
                title="Receita Total"
                value={formatCurrency(metrics.totalRevenue)}
                description="No período selecionado"
                icon={DollarSign}
                iconColor="text-green-600"
                valueColor="text-green-600"
              />
              <StatsCard
                title="Total de Sessões"
                value={metrics.totalSessions}
                description="Sessões realizadas"
                icon={Camera}
                iconColor="text-blue-600"
              />
              <StatsCard
                title="Ticket Médio"
                value={formatCurrency(metrics.averageSessionValue)}
                description="Valor médio por sessão"
                icon={TrendingUp}
                iconColor="text-purple-600"
              />
              <StatsCard
                title="Sessões Recentes"
                value={metrics.recentSessions}
                description="Últimos 30 dias"
                icon={CheckCircle}
                iconColor="text-green-600"
                valueColor="text-green-600"
              />
              <StatsCard
                title="Pagamentos Vencidos"
                value={metrics.overduePayments}
                description="Precisam atenção"
                icon={AlertTriangle}
                iconColor="text-red-600"
                valueColor="text-red-600"
              />
              <StatsCard
                title="Pagamentos Pendentes"
                value={metrics.pendingPayments}
                description="Aguardando pagamento"
                icon={XCircle}
                iconColor="text-yellow-600"
                valueColor="text-yellow-600"
              />
            </div>

            {/* Gráficos e Análises */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Gráfico de Receita Mensal */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart className="h-5 w-5" />
                    Evolução da Receita
                  </CardTitle>
                  <CardDescription>
                    Distribuição de receita por tipo de serviço por mês
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {/* Legenda de Cores */}
                  <div className="mb-4 p-3 bg-muted/50 rounded-lg">
                    <div className="text-sm font-medium text-foreground mb-2">Legenda de Tipos de Serviço:</div>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(59, 130, 246, 0.9)' }}></div>
                        <span>Ensaio Família</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(236, 72, 153, 0.9)' }}></div>
                        <span>Ensaio Gestante</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(245, 158, 11, 0.9)' }}></div>
                        <span>Ensaio Infantil</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(147, 51, 234, 0.9)' }}></div>
                        <span>Ensaio Feminino</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(239, 68, 68, 0.9)' }}></div>
                        <span>Casal</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(34, 197, 94, 0.9)' }}></div>
                        <span>Casamento</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(99, 102, 241, 0.9)' }}></div>
                        <span>Book</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(249, 115, 22, 0.9)' }}></div>
                        <span>Newborn</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(20, 184, 166, 0.9)' }}></div>
                        <span>Evento</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(6, 182, 212, 0.9)' }}></div>
                        <span>Formatura</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(244, 63, 94, 0.9)' }}></div>
                        <span>Aniversário</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(16, 185, 129, 0.9)' }}></div>
                        <span>Dia das Mães</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(139, 92, 246, 0.9)' }}></div>
                        <span>Parto</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(107, 114, 128, 0.9)' }}></div>
                        <span>Acompanhamento</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(71, 85, 105, 0.9)' }}></div>
                        <span>Institucional</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(217, 70, 239, 0.9)' }}></div>
                        <span>Memórias Polaroid</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: 'rgba(245, 158, 11, 0.9)' }}></div>
                        <span>Smash the Cake</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {revenueData.map((item, index) => {
                      // Usar dados reais de distribuição mensal do banco de dados
                      console.log('Comparando meses:', {
                        itemMonthName: item.monthName,
                        itemMonthNameLower: item.monthName.toLowerCase(),
                        itemMonth: item.month,
                        availableMonths: monthlyDistributionData.map(m => ({ month: m.month, monthName: m.monthName })),
                        monthlyDistributionData: monthlyDistributionData
                      });
                      
                      // Tentar encontrar por nome do mês primeiro
                      let monthDistribution = monthlyDistributionData.find(
                        month => month.monthName === item.monthName
                      );
                      
                      // Se não encontrar, tentar por número do mês
                      if (!monthDistribution) {
                        monthDistribution = monthlyDistributionData.find(
                          month => month.month === item.month
                        );
                      }
                      
                      console.log(`Processando mês ${item.monthName}:`, {
                        revenue: item.revenue,
                        count: item.count,
                        monthDistribution: monthDistribution,
                        allMonthlyData: monthlyDistributionData
                      });
                      
                      let serviceTypesForMonth: Array<{
                        type: ServiceType;
                        revenue: number;
                        color: string;
                      }> = [];
                      
                      if (item.revenue > 0) {
                        if (monthDistribution && monthDistribution.serviceTypes && monthDistribution.serviceTypes.length > 0) {
                        // Usar dados reais do banco de dados
                        serviceTypesForMonth = monthDistribution.serviceTypes
                          .map((serviceType: any) => ({
                            type: serviceType.serviceType as ServiceType,
                            revenue: serviceType.revenue,
                            color: getServiceTypeColor(serviceType.serviceType)
                          }))
                          .filter((service: { type: ServiceType; revenue: number; color: string }) => service.revenue > 0);
                          
                          console.log(`Dados reais para ${item.monthName}:`, serviceTypesForMonth);
                        } else {
                        // Fallback: usar dados gerais de tipos de serviço quando não há distribuição mensal específica
                        const availableServices = serviceTypeData
                          .filter((service: ServiceTypeData) => service.revenue > 0)
                          .sort((a: ServiceTypeData, b: ServiceTypeData) => b.revenue - a.revenue)
                          .slice(0, 3); // Limitar a 3 tipos para não sobrecarregar o gráfico
                        
                        if (availableServices.length > 0) {
                          // Distribuir a receita do mês proporcionalmente entre os tipos disponíveis
                          const totalServiceRevenue = availableServices.reduce((sum: number, service: ServiceTypeData) => sum + service.revenue, 0);
                          serviceTypesForMonth = availableServices.map((service: ServiceTypeData) => ({
                            type: service.serviceType as ServiceType,
                            revenue: (service.revenue / totalServiceRevenue) * item.revenue,
                            color: getServiceTypeColor(service.serviceType)
                          }));
                        } else {
                          // Se não há dados de tipos de serviço, criar um item genérico
                          serviceTypesForMonth = [{
                            type: ServiceType.ENSAIO_FAMILIA as ServiceType,
                            revenue: item.revenue,
                            color: getServiceTypeColor(ServiceType.ENSAIO_FAMILIA)
                          }];
                        }
                        
                          console.log(`Fallback para ${item.monthName}:`, serviceTypesForMonth);
                        }
                      }

                      return (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-foreground font-medium">{item.monthName}</span>
                            <div className="flex gap-4">
                              <span className="text-green-600">{formatCurrency(item.revenue)}</span>
                              <span className="text-blue-600">{item.count} sessões</span>
                            </div>
                          </div>
                          {serviceTypesForMonth.length > 0 ? (
                            <div className="flex bg-muted rounded-full h-4 overflow-hidden border border-border">
                              {serviceTypesForMonth.map((service, serviceIndex) => (
                                <div 
                                  key={serviceIndex}
                                  className="h-4 transition-all duration-300 flex-shrink-0"
                                  style={{ 
                                    width: `${(service.revenue / item.revenue) * 100}%`,
                                    minWidth: service.revenue > 0 ? '8px' : '0px',
                                    backgroundColor: service.color,
                                    borderRight: serviceIndex < serviceTypesForMonth.length - 1 ? '1px solid rgba(255,255,255,0.3)' : 'none'
                                  }}
                                  title={`${getServiceTypeLabel(service.type)}: ${formatCurrency(service.revenue)} (${((service.revenue / item.revenue) * 100).toFixed(1)}%)`}
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="bg-muted rounded-full h-4 border border-border"></div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Sumário de Tipos de Serviço */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Distribuição por Tipo de Serviço
                  </CardTitle>
                  <CardDescription>
                    Gráfico proporcional da receita por tipo
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <ServiceTypeDonutChart data={calculateServiceTypePercentages()} />
                </CardContent>
              </Card>

              {/* Serviços Mais Populares */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Camera className="h-5 w-5" />
                    Serviços Mais Contratados
                  </CardTitle>
                  <CardDescription>
                    Ranking por quantidade e receita
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {serviceTypeData
                      .sort((a, b) => b.count - a.count) // Ordenar por quantidade de sessões (decrescente)
                      .map((service, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <div className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getServiceTypeColor(service.serviceType) }}></div>
                            <span className="text-foreground font-medium">
                              {getServiceTypeLabel(service.serviceType as ServiceType)}
                            </span>
                          </div>
                          <div className="flex gap-4">
                            <span className="text-green-600">{formatCurrency(service.revenue)}</span>
                            <span className="text-blue-600">{service.count} sessões</span>
                          </div>
                        </div>
                        <div className="bg-muted rounded-full h-2">
                          <div 
                            className="h-2 rounded-full transition-all duration-300"
                            style={{ 
                              width: `${serviceTypeData.length > 0 ? (service.count / Math.max(...serviceTypeData.map(s => s.count))) * 100 : 0}%`,
                              backgroundColor: getServiceTypeColor(service.serviceType)
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </SystemHeader>
    </>
  );
};

export default RelatoriosPage;
