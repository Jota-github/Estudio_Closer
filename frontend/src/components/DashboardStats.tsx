import React from "react";
import {
  TrendingUp,
  DollarSign,
  Camera,
  Users,
  CheckCircle,
  Calendar,
  Plus,
  Package,
} from "lucide-react";
import { StatsCard } from "@/components/StatsCard";
import { DashboardStats } from "@/types";

interface DashboardStatsProps {
  stats: DashboardStats | null;
  statsDescriptions: {
    newClients: string;
    pendingSessions: string;
    totalSessions: string;
    pendingPhotos: string;
  };
  formatCurrency: (value: number) => string;
  onAddClient?: () => void;
  onAddService?: () => void;
}

export const DashboardStatsComponent: React.FC<DashboardStatsProps> = ({
  stats,
  statsDescriptions,
  formatCurrency,
  onAddClient,
  onAddService,
}) => {
  return (
    <>
      {/* Primary Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total de Clientes"
          value={stats?.totalClients || 0}
          description={statsDescriptions.newClients}
          icon={Users}
          emptyAction={
            onAddClient
              ? {
                  label: "Adicionar primeiro cliente",
                  onClick: onAddClient,
                  icon: Plus,
                }
              : undefined
          }
          emptyMessage="Comece cadastrando seu primeiro cliente"
        />
        <StatsCard
          title="Valores a Receber"
          value={formatCurrency(stats?.pendingAmount || 0)}
          description={statsDescriptions.pendingSessions}
          icon={DollarSign}
          emptyMessage="Nenhum valor pendente no momento"
        />
        <StatsCard
          title="Sessões Este Mês"
          value={stats?.sessionsThisMonth || 0}
          description={statsDescriptions.totalSessions}
          icon={Camera}
          iconColor="text-blue-600"
          emptyAction={
            onAddService
              ? {
                  label: "Registe primeira sessão",
                  onClick: onAddService,
                  icon: Package,
                }
              : undefined
          }
          emptyMessage="Registe sua primeira sessão fotográfica"
        />
        <StatsCard
          title="Fotos Entregues"
          value={stats?.deliveredPhotos || 0}
          description={statsDescriptions.pendingPhotos}
          icon={CheckCircle}
          iconColor="text-green-600"
          emptyMessage="Nenhuma foto entregue ainda"
        />
      </div>

      {/* Additional Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <StatsCard
          title="Receita Total"
          value={formatCurrency(stats?.totalRevenue || 0)}
          description="Total recebido"
          icon={TrendingUp}
          iconColor="text-green-600"
          valueColor="text-green-600"
          emptyMessage="Suas receitas aparecerão aqui assim que a primeira sessão for paga"
        />
        <StatsCard
          title="Clientes com Fotos Pendentes"
          value={stats?.pendingPhotos || 0}
          description="Precisam receber fotos"
          icon={Camera}
          iconColor="text-yellow-600"
          valueColor="text-yellow-600"
          emptyMessage="Nenhuma foto pendente de entrega"
        />
        <StatsCard
          title="Clientes com Pagamentos Pendentes"
          value={stats?.pendingSessions || 0}
          description="Precisam efetuar pagamento"
          icon={Calendar}
          iconColor="text-red-600"
          valueColor="text-red-600"
          emptyMessage="Nenhum pagamento pendente"
        />
        {stats?.refundedAmount && stats.refundedAmount > 0 && (
          <StatsCard
            title="Total Reembolsado"
            value={formatCurrency(stats.refundedAmount)}
            description="Valor total devolvido aos clientes"
            icon={DollarSign}
            iconColor="text-orange-600"
            valueColor="text-orange-600"
            emptyMessage="Nenhum reembolso processado"
          />
        )}
      </div>
    </>
  );
};
