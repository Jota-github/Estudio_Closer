import { useState, useEffect, useCallback, useMemo } from "react";
import { ApiService } from "@/services/api";
import { ServiceType } from "@/types";

interface RevenueData {
  month: number;
  monthName: string;
  revenue: number;
  count: number;
}

interface ServiceTypeData {
  serviceType: ServiceType;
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

export const useReports = () => {
  const [loading, setLoading] = useState(true);
  const [periodFilter, setPeriodFilter] = useState("year");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  // Dados para relatórios
  const [revenueData, setRevenueData] = useState<RevenueData[]>([]);
  const [serviceTypeData, setServiceTypeData] = useState<ServiceTypeData[]>([]);
  const [monthlyDistributionData, setMonthlyDistributionData] = useState<any[]>(
    []
  );
  const [topClients, setTopClients] = useState<ClientData[]>([]);
  const [metrics, setMetrics] = useState<SystemMetrics>({
    totalClients: 0,
    totalSessions: 0,
    totalRevenue: 0,
    pendingPayments: 0,
    overduePayments: 0,
    recentSessions: 0,
    monthlyGrowth: 0,
    averageSessionValue: 0,
  });

  const [paymentsByMethod, setPaymentsByMethod] = useState<
    Array<{ method: string; count: number; amount: number }>
  >([]);

  // Mapeamento de cores para tipos de serviço (hex para gráficos)
  const getServiceTypeColor = useCallback(
    (serviceType: ServiceType): string => {
      const colorMap: { [key: string]: string } = {
        [ServiceType.ENSAIO_FAMILIA]: "rgba(59, 130, 246, 0.9)",
        [ServiceType.ENSAIO_GESTANTE]: "rgba(236, 72, 153, 0.9)",
        [ServiceType.ENSAIO_INFANTIL]: "rgba(245, 158, 11, 0.9)",
        [ServiceType.ENSAIO_FEMININO]: "rgba(147, 51, 234, 0.9)",
        [ServiceType.CASAL]: "rgba(239, 68, 68, 0.9)",
        [ServiceType.CASAMENTO]: "rgba(34, 197, 94, 0.9)",
        [ServiceType.BOOK]: "rgba(99, 102, 241, 0.9)",
        [ServiceType.NEWBORN]: "rgba(249, 115, 22, 0.9)",
        [ServiceType.EVENTO]: "rgba(20, 184, 166, 0.9)",
        [ServiceType.FORMATURA]: "rgba(6, 182, 212, 0.9)",
        [ServiceType.ANIVERSARIO]: "rgba(244, 63, 94, 0.9)",
        [ServiceType.DIA_DAS_MAES]: "rgba(16, 185, 129, 0.9)",
        [ServiceType.SMASH_THE_CAKE]: "rgba(245, 158, 11, 0.9)",
        [ServiceType.PARTO]: "rgba(139, 92, 246, 0.9)",
        [ServiceType.ACOMPANHAMENTO]: "rgba(107, 114, 128, 0.9)",
        [ServiceType.INSTITUCIONAL]: "rgba(71, 85, 105, 0.9)",
        [ServiceType.MEMORIAS_POLAROID]: "rgba(217, 70, 239, 0.9)",
      };
      return colorMap[serviceType] || "rgba(156, 163, 175, 0.9)";
    },
    []
  );

  // Use useMemo para calcular dados derivados uma única vez
  const serviceTypePercentages = useMemo(() => {
    if (!serviceTypeData || serviceTypeData.length === 0) return [];

    const totalRevenue = serviceTypeData.reduce(
      (sum: number, service: ServiceTypeData) => sum + service.revenue,
      0
    );

    return serviceTypeData.map((service: ServiceTypeData) => ({
      ...service,
      percentage: totalRevenue > 0 ? (service.revenue / totalRevenue) * 100 : 0,
      color: getServiceTypeColor(service.serviceType),
    }));
  }, [serviceTypeData, getServiceTypeColor]);

  const fetchReportsData = useCallback(async () => {
    try {
      setLoading(true);

      // Preparar parâmetros de data
      let yearParam: string | undefined;
      let startDateParam: string | undefined;
      let endDateParam: string | undefined;

      if (periodFilter === "custom" && dateFrom && dateTo) {
        startDateParam = dateFrom;
        endDateParam = dateTo;
      } else {
        yearParam = new Date().getFullYear().toString();
      }

      // Carregar dados dos relatórios em paralelo
      const [
        revenueResponse,
        serviceStatsResponse,
        monthlyDistributionResponse,
        topClientsResponse,
        systemMetricsResponse,
        paymentsByMethodResponse,
      ] = await Promise.all([
        ApiService.getRevenueByMonth(
          yearParam ? parseInt(yearParam) : undefined
        ),
        ApiService.getServiceTypeStats(),
        ApiService.getMonthlyServiceDistribution(
          yearParam ? parseInt(yearParam) : undefined
        ),
        ApiService.getTopClients(10),
        ApiService.getSystemMetrics(),
        ApiService.getPaymentsByMethod(
          startDateParam && endDateParam
            ? {
                startDate: startDateParam,
                endDate: endDateParam,
                status: "COMPLETED",
              }
            : {
                year: yearParam ? parseInt(yearParam) : undefined,
                status: "COMPLETED",
              }
        ),
      ]);

      setRevenueData(Array.isArray(revenueResponse) ? revenueResponse : []);

      setRevenueData(Array.isArray(revenueResponse) ? revenueResponse : []);
      setServiceTypeData(
        Array.isArray(serviceStatsResponse) ? serviceStatsResponse : []
      );
      setMonthlyDistributionData(
        Array.isArray(monthlyDistributionResponse)
          ? monthlyDistributionResponse
          : []
      );
      setTopClients(
        Array.isArray(topClientsResponse) ? topClientsResponse : []
      );
      setMetrics(
        systemMetricsResponse || {
          totalClients: 0,
          totalSessions: 0,
          totalRevenue: 0,
          pendingPayments: 0,
          overduePayments: 0,
          recentSessions: 0,
          monthlyGrowth: 0,
          averageSessionValue: 0,
        }
      );

      setPaymentsByMethod(
        Array.isArray(paymentsByMethodResponse) ? paymentsByMethodResponse : []
      );
    } catch (error) {
      console.error("Erro ao carregar dados dos relatórios:", error);
      // Valores padrão em caso de erro
      setRevenueData([]);
      setServiceTypeData([]);
      setMonthlyDistributionData([]);
      setTopClients([]);
      setPaymentsByMethod([]);
    } finally {
      setLoading(false);
    }
  }, [periodFilter, dateFrom, dateTo]);

  const handleGerarRelatorio = useCallback(async () => {
    try {
      const response = await ApiService.getResumoRelatorio();

      // Criar arquivo de texto com o resumo
      const blob = new Blob([response.resumo], {
        type: "text/plain;charset=utf-8",
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-geral-${
        new Date().toISOString().split("T")[0]
      }.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      alert("Erro ao gerar relatório. Tente novamente.");
    }
  }, []);

  useEffect(() => {
    fetchReportsData();
  }, [fetchReportsData]);

  // Sempre atualizar dados quando a página for carregada
  useEffect(() => {
    fetchReportsData();
  }, []);

  const maxRevenue =
    revenueData.length > 0
      ? Math.max(...revenueData.map((item: RevenueData) => item.revenue))
      : 1;
  const maxSessions =
    revenueData.length > 0
      ? Math.max(...revenueData.map((item: RevenueData) => item.count))
      : 1;

  const periodOptions = [
    { value: "week", label: "Esta Semana" },
    { value: "month", label: "Este Mês" },
    { value: "quarter", label: "Este Trimestre" },
    { value: "year", label: "Este Ano" },
    { value: "custom", label: "Personalizado" },
  ];

  return {
    loading,
    periodFilter,
    setPeriodFilter,
    dateFrom,
    setDateFrom,
    dateTo,
    setDateTo,
    revenueData,
    serviceTypeData,
    monthlyDistributionData,
    topClients,
    metrics,
    maxRevenue,
    maxSessions,
    periodOptions,
    getServiceTypeColor,
    serviceTypePercentages,
    handleGerarRelatorio,
    refresh: fetchReportsData,
    paymentsByMethod,
  };
};
