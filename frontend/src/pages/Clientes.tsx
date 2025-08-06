import React from "react";
import { SystemHeader } from "../components/SystemHeader";
import { useClientListWithSessions } from "../hooks/useClientListWithSessions";
import { ClientListFilters } from "../components/ClientListFilters";
import { ClientTable } from "../components/ClientTable";
import { EmptyState } from "../components/EmptyState";
import { Users, Plus } from "lucide-react";
import Link from "next/link";

const ClientesPage: React.FC = () => {
  const {
    loading,
    searchTerm,
    serviceFilter,
    statusFilter,
    filteredClients,
    handleSearchChange,
    handleServiceFilterChange,
    handleStatusFilterChange,
    handleDeleteClient,
    getClientPaymentStatus,
  } = useClientListWithSessions();

  return (
    <>
      <SystemHeader
        title="Clientes"
        subtitle="Gerencie seus clientes e acompanhe pagamentos"
        showLogo={false}
      >
        <div className="painel-conteudo-moderno dark:painel-conteudo-moderno">
          <div className="container-painel">
            {/* Filters */}
            <ClientListFilters
              searchTerm={searchTerm}
              serviceFilter={serviceFilter}
              statusFilter={statusFilter}
              onSearchChange={handleSearchChange}
              onServiceFilterChange={handleServiceFilterChange}
              onStatusFilterChange={handleStatusFilterChange}
            />

            {/* Clients Table or Empty State */}
            {!loading && filteredClients.length === 0 ? (
              <EmptyState
                icon={Users}
                title="Nenhum cliente encontrado"
                description="Comece cadastrando seu primeiro cliente para gerenciar sessões e pagamentos."
                actionLabel="Cadastrar Cliente"
                onAction={() => (window.location.href = "/clientes/cadastrar")}
              />
            ) : (
              <ClientTable
                clients={filteredClients}
                loading={loading}
                getClientPaymentStatus={getClientPaymentStatus}
                handleDeleteClient={handleDeleteClient}
              />
            )}
          </div>
        </div>
      </SystemHeader>
    </>
  );
};

export default ClientesPage;
