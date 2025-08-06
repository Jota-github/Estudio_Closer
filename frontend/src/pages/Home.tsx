import React from "react";
import Head from "next/head";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import {
  DollarSign,
  Users,
  FileText,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { QuickActionsList } from "../components/QuickActionsList";
import { SystemHeader } from "../components/SystemHeader";
import { DashboardStatsComponent } from "../components/DashboardStats";
import { useDashboard } from "../hooks/useDashboard";

const Home: React.FC = () => {
  const {
    stats,
    loading,
    error,
    statsDescriptions,
    formatCurrency,
    refresh,
    clearError,
  } = useDashboard();

  if (loading) {
    return <LoadingSpinner message="Carregando estatísticas..." />;
  }

  if (error && !stats) {
    return (
      <>
        <Head>
          <title>Dashboard - Closer</title>
          <meta
            name="description"
            content="Dashboard do sistema de gerenciamento do Estudio Closer"
          />
        </Head>
        <SystemHeader>
          <div className="flex flex-col items-center justify-center py-12">
            <Alert variant="destructive" className="max-w-md">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Erro ao carregar dashboard</AlertTitle>
              <AlertDescription className="mb-4">{error}</AlertDescription>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={refresh}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Tentar novamente
                </Button>
                <Button variant="ghost" size="sm" onClick={clearError}>
                  Fechar
                </Button>
              </div>
            </Alert>
          </div>
        </SystemHeader>
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Dashboard - Closer</title>
        <meta
          name="description"
          content="Dashboard do sistema de gerenciamento do Estudio Closer"
        />
      </Head>
      <SystemHeader>
        {/* Error Alert (if stats loaded but with errors) */}
        {error && stats && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              {error}
              <Button
                variant="ghost"
                size="sm"
                onClick={clearError}
                className="ml-2"
              >
                Fechar
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Refresh Button */}
        <div className="flex justify-end mb-6">
          <Button variant="outline" onClick={refresh} disabled={loading}>
            <RefreshCw
              className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`}
            />
            Atualizar
          </Button>
        </div>

        {/* Stats Section or Empty State */}
        {stats && Object.values(stats).some((value) => value > 0) ? (
          <DashboardStatsComponent
            stats={stats}
            statsDescriptions={statsDescriptions}
            formatCurrency={formatCurrency}
          />
        ) : (
          <EmptyState
            icon={DollarSign}
            title="Nenhum dado disponível"
            description="Comece cadastrando clientes e criando sessões para ver estatísticas do seu negócio."
            actionLabel="Cadastrar Cliente"
            onAction={() => (window.location.href = "/clientes/cadastrar")}
            variant="compact"
          />
        )}

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Ações Rápidas</CardTitle>
              <CardDescription>
                Acesse as funcionalidades principais do sistema
              </CardDescription>
            </CardHeader>
            <CardContent>
              <QuickActionsList
                actions={[
                  {
                    href: "/servicos",
                    icon: DollarSign,
                    title: "Gerenciar Serviços e Recebimentos",
                    description: "Controle de sessões, pagamentos e entregas",
                    isPrimary: true,
                  },
                  {
                    href: "/clientes",
                    icon: Users,
                    title: "Gerenciar Clientes",
                    description: "Cadastro e informações dos clientes",
                  },
                  {
                    href: "/relatorios",
                    icon: FileText,
                    title: "Visualizar Relatórios",
                    description: "Análises e estatísticas do negócio",
                  },
                ]}
              />
            </CardContent>
          </Card>
        </div>
      </SystemHeader>
    </>
  );
};

export default Home;
