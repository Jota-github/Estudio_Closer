import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { Alert, AlertDescription, AlertTitle } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import {
  Wallet,
  Users,
  FileText,
  AlertTriangle,
  RefreshCw,
} from "lucide-react";
import { LoadingSpinner } from "../components/LoadingSpinner";
import { QuickActionsSection } from "../components/QuickActionsSection";
import { SystemHeader } from "../components/SystemHeader";
import { DashboardStatsComponent } from "../components/DashboardStats";
import { ErrorAlert } from "../components/ErrorAlert";
import { RefreshButton } from "../components/RefreshButton";
import { useDashboard } from "../hooks/useDashboard";

const Home: React.FC = () => {
  const router = useRouter();
  const {
    stats,
    loading,
    error,
    statsDescriptions,
    formatCurrency,
    refresh,
    clearError,
  } = useDashboard();

  const handleAddClient = () => {
    router.push("/clientes/cadastrar");
  };

  const handleAddService = () => {
    router.push("/servicos/adicionar");
  };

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
        {error && stats && <ErrorAlert message={error} onClose={clearError} />}

        {/* Refresh Button */}
        <div className="flex justify-end mb-6">
          <RefreshButton onClick={refresh} loading={loading} />
        </div>

        {/* Stats Section */}
        <DashboardStatsComponent
          stats={stats}
          statsDescriptions={statsDescriptions}
          formatCurrency={formatCurrency}
          onAddClient={handleAddClient}
          onAddService={handleAddService}
        />

        {/* Quick Actions */}
        <div className="grid grid-cols-1 gap-6">
          <QuickActionsSection
            actions={[
              {
                href: "/servicos",
                icon: Wallet,
                title: "Gerenciar Serviços e Recebimentos",
                description: "Controle de sessões, pagamentos e entregas",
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
        </div>
      </SystemHeader>
    </>
  );
};

export default Home;
