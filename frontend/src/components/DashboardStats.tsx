import React from 'react';
import { TrendingUp, DollarSign, Camera, Users, CheckCircle, Calendar } from 'lucide-react';
import { StatsCard } from '@/components/StatsCard';

interface DashboardStats {
  totalClients: number;
  newClientsThisMonth: number;
  pendingAmount: number;
  pendingSessions: number;
  sessionsThisMonth: number;
  totalSessions: number;
  deliveredPhotos: number;
  pendingPhotos: number;
  totalRevenue: number;
}

interface DashboardStatsProps {
  stats: DashboardStats | null;
  statsDescriptions: {
    newClients: string;
    pendingSessions: string;
    totalSessions: string;
    pendingPhotos: string;
  };
  formatCurrency: (value: number) => string;
}

export const DashboardStatsComponent: React.FC<DashboardStatsProps> = ({
  stats,
  statsDescriptions,
  formatCurrency,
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
        />
        <StatsCard
          title="Valores a Receber"
          value={formatCurrency(stats?.pendingAmount || 0)}
          description={statsDescriptions.pendingSessions}
          icon={DollarSign}
        />
        <StatsCard
          title="Sessões Este Mês"
          value={stats?.sessionsThisMonth || 0}
          description={statsDescriptions.totalSessions}
          icon={Camera}
          iconColor="text-blue-600"
        />
        <StatsCard
          title="Fotos Entregues"
          value={stats?.deliveredPhotos || 0}
          description={statsDescriptions.pendingPhotos}
          icon={CheckCircle}
          iconColor="text-green-600"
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
        />
        <StatsCard
          title="Clientes com Fotos Pendentes"
          value={stats?.pendingPhotos || 0}
          description="Precisam receber fotos"
          icon={Camera}
          iconColor="text-yellow-600"
          valueColor="text-yellow-600"
        />
        <StatsCard
          title="Clientes com Pagamentos Pendentes"
          value={stats?.pendingSessions || 0}
          description="Precisam efetuar pagamento"
          icon={Calendar}
          iconColor="text-red-600"
          valueColor="text-red-600"
        />
      </div>
    </>
  );
}; 