import React from 'react';
import Link from 'next/link';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Plus } from "lucide-react";
import { ServiceType } from "@/types";
import { getServiceTypeLabel } from "@/utils/helpers";

interface ClientListFiltersProps {
  searchTerm: string;
  serviceFilter: string;
  statusFilter: string;
  onSearchChange: (value: string) => void;
  onServiceFilterChange: (value: string) => void;
  onStatusFilterChange: (value: string) => void;
}

export const ClientListFilters: React.FC<ClientListFiltersProps> = ({
  searchTerm,
  serviceFilter,
  statusFilter,
  onSearchChange,
  onServiceFilterChange,
  onStatusFilterChange,
}) => {
  return (
    <div className="flex gap-4 mb-6">
      {/* Campo de busca */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
        <Input
          placeholder="Buscar por nome ou email..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-10 bg-background text-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
        />
      </div>

      {/* Filtro por tipo de serviço */}
      <Select value={serviceFilter} onValueChange={onServiceFilterChange}>
        <SelectTrigger className="w-[200px] bg-background border-border dark:bg-gray-800 dark:border-gray-600">
          <SelectValue placeholder="Tipo de Serviço" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os Serviços</SelectItem>
          <SelectItem value={ServiceType.ENSAIO_FAMILIA}>
            {getServiceTypeLabel(ServiceType.ENSAIO_FAMILIA)}
          </SelectItem>
          <SelectItem value={ServiceType.ENSAIO_GESTANTE}>
            {getServiceTypeLabel(ServiceType.ENSAIO_GESTANTE)}
          </SelectItem>
          <SelectItem value={ServiceType.ENSAIO_INFANTIL}>
            {getServiceTypeLabel(ServiceType.ENSAIO_INFANTIL)}
          </SelectItem>
          <SelectItem value={ServiceType.CASAMENTO}>
            {getServiceTypeLabel(ServiceType.CASAMENTO)}
          </SelectItem>
          <SelectItem value={ServiceType.NEWBORN}>
            {getServiceTypeLabel(ServiceType.NEWBORN)}
          </SelectItem>
          <SelectItem value={ServiceType.BOOK}>
            {getServiceTypeLabel(ServiceType.BOOK)}
          </SelectItem>
          <SelectItem value={ServiceType.EVENTO}>
            {getServiceTypeLabel(ServiceType.EVENTO)}
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Filtro por status de pagamento */}
      <Select value={statusFilter} onValueChange={onStatusFilterChange}>
        <SelectTrigger className="w-[180px] bg-background border-border dark:bg-gray-800 dark:border-gray-600">
          <SelectValue placeholder="Status Pagamento" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os Status</SelectItem>
          <SelectItem value="paid">Pago</SelectItem>
          <SelectItem value="pending">Pendente</SelectItem>
          <SelectItem value="overdue">Atrasado</SelectItem>
          <SelectItem value="no_payment">Sem Pagamento</SelectItem>
        </SelectContent>
      </Select>

      {/* Botão para adicionar novo cliente */}
      <Link href="/clientes/cadastrar">
        <Button className="whitespace-nowrap">
          <Plus className="h-4 w-4 mr-2" />
          Novo Cliente
        </Button>
      </Link>
    </div>
  );
}; 