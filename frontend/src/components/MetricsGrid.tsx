import React from 'react';
import { StatsCard } from "./StatsCard";
import { formatCurrency } from "../utils/helpers";
import { DollarSign, Camera, TrendingUp, CheckCircle, AlertTriangle, XCircle } from "lucide-react";

interface MetricsGridProps {
  metrics: {
    totalRevenue: number;
    totalSessions: number;
    averageSessionValue: number;
    recentSessions: number;
    overduePayments: number;
    pendingPayments: number;
  };
}

export const MetricsGrid: React.FC<MetricsGridProps> = ({ metrics }) => {
  return (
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
  );
}; 