import React from 'react';
import { SystemHeader } from "../components/SystemHeader";
import { useClientListWithSessions } from "../hooks/useClientListWithSessions";
import { ClientListFilters } from '../components/ClientListFilters';
import { ClientTable } from '../components/ClientTable';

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
      <SystemHeader title="Clientes" subtitle="Gerencie seus clientes e acompanhe pagamentos" showLogo={false}>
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

            {/* Clients Table */}
            <ClientTable
              clients={filteredClients}
              loading={loading}
              getClientPaymentStatus={getClientPaymentStatus}
              handleDeleteClient={handleDeleteClient}
            />
          </div>
        </div>
      </SystemHeader>
    </>
  );
};

export default ClientesPage; 