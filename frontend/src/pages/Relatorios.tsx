import React from 'react';
import { LoadingSpinner } from "../components/LoadingSpinner"
import { SystemHeader } from "../components/SystemHeader"
import { ReportFilters } from "../components/ReportFilters"
import { MetricsGrid } from "../components/MetricsGrid"
import { MonthlyRevenueChart } from "../components/MonthlyRevenueChart"
import { PopularServicesList } from "../components/PopularServicesList"
import { ServiceTypeDistributionCard } from "../components/ServiceTypeDistributionCard"
import { useReports } from "../hooks/useReports"

const RelatoriosPage: React.FC = () => {
  const reports = useReports();

  if (reports.loading) {
    return <LoadingSpinner message="Carregando relatórios..." />;
  }

  return (
    <>
      <SystemHeader title="Relatórios" subtitle="Análises e estatísticas do negócio" showLogo={false}>
        <div className="painel-conteudo-moderno dark:painel-conteudo-moderno">
          <div className="container-painel">
            {/* Filtros de Período */}
            <ReportFilters
              periodFilter={reports.periodFilter}
              setPeriodFilter={reports.setPeriodFilter}
              dateFrom={reports.dateFrom}
              setDateFrom={reports.setDateFrom}
              dateTo={reports.dateTo}
              setDateTo={reports.setDateTo}
              periodOptions={reports.periodOptions}
              onGenerateReport={reports.handleGerarRelatorio}
            />

            {/* Métricas Principais */}
            <MetricsGrid metrics={reports.metrics} />

            {/* Gráficos e Análises */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Gráfico de Receita Mensal */}
              <MonthlyRevenueChart
                revenueData={reports.revenueData}
                monthlyDistributionData={reports.monthlyDistributionData}
                serviceTypeData={reports.serviceTypeData}
                getServiceTypeColor={reports.getServiceTypeColor}
              />

              {/* Distribuição por Tipo de Serviço */}
              <ServiceTypeDistributionCard data={reports.serviceTypePercentages} />

              {/* Serviços Mais Populares */}
              <PopularServicesList
                serviceTypeData={reports.serviceTypeData}
                getServiceTypeColor={reports.getServiceTypeColor}
              />
            </div>
          </div>
        </div>
      </SystemHeader>
    </>
  );
};

export default RelatoriosPage;
