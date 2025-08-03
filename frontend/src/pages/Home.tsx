import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { ScrollHeader } from "../components/scroll-header"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card"
import { Button } from "../components/ui/button"
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert"
import { TrendingUp, DollarSign, Camera, Users, CheckCircle, Calendar, FileText } from "lucide-react"
import { formatCurrency } from "../utils/helpers"
import { ApiService } from "../services/api"
import { StatsCard } from "../components/StatsCard"
import { LoadingSpinner } from "../components/LoadingSpinner"
import { PageFooter } from "../components/PageFooter"
import { QuickActionsList } from "../components/QuickActionsList"
import { SystemHeader } from "../components/SystemHeader"

const Home: React.FC = () => {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchStats();
  }, []);

    const fetchStats = async () => {
      try {
        setLoading(true);
        const dashboardStats = await ApiService.getDashboardStats();
        setStats(dashboardStats);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao carregar estatísticas');
      } finally {
        setLoading(false);
      }
    };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency', 
      currency: 'BRL' 
    }).format(value);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <ScrollHeader />
        <main className="flex-1 pt-16">
          <div className="container px-4 md:px-6 py-8">
            <LoadingSpinner message="Carregando estatísticas..." />
          </div>
        </main>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <ScrollHeader />
        <main className="flex-1 pt-16">
          <div className="container px-4 md:px-6 py-8">
            <Alert variant="destructive">
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        </main>
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Dashboard - Closer</title>
        <meta name="description" content="Dashboard do sistema de gerenciamento do Estudio Closer" />
      </Head>
      <SystemHeader>
        {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <StatsCard
                title="Total de Clientes"
                value={stats?.totalClients || 0}
                description={`${stats?.newClientsThisMonth || 0} novo${stats?.newClientsThisMonth !== 1 ? 's' : ''} este mês`}
                icon={Users}
              />
              <StatsCard
                title="Valores a Receber"
                value={formatCurrency(stats?.pendingAmount || 0)}
                description={`${stats?.pendingSessions || 0} serviço${stats?.pendingSessions !== 1 ? 's' : ''} pendente${stats?.pendingSessions !== 1 ? 's' : ''}`}
                icon={DollarSign}
              />
              <StatsCard
                title="Sessões Este Mês"
                value={stats?.sessionsThisMonth || 0}
                description={`Total de ${stats?.totalSessions || 0} sessões`}
                icon={Camera}
                iconColor="text-blue-600"
              />
              <StatsCard
                title="Fotos Entregues"
                value={stats?.deliveredPhotos || 0}
                description={`${stats?.pendingPhotos || 0} pendente${stats?.pendingPhotos !== 1 ? 's' : ''} de entrega`}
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

            {/* Quick Actions - Novo Design de Lista */}
            <div className="grid grid-cols-1 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ações Rápidas</CardTitle>
                  <CardDescription>Acesse as funcionalidades principais do sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <QuickActionsList 
                    actions={[
                      {
                        href: "/servicos",
                        icon: DollarSign,
                        title: "Gerenciar Serviços e Recebimentos",
                        description: "Controle de sessões, pagamentos e entregas",
                        isPrimary: true
                      },
                      {
                        href: "/clientes",
                        icon: Users,
                        title: "Gerenciar Clientes",
                        description: "Cadastro e informações dos clientes"
                      },
                      {
                        href: "/relatorios",
                        icon: FileText,
                        title: "Visualizar Relatórios",
                    description: "Análises e estatísticas do negócio"
                      }
                    ]}
                  />
                </CardContent>
              </Card>
            </div>
      </SystemHeader>
    </>
  )
}

export default Home; 