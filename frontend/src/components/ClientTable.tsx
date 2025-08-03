import React from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ClientWithSessions } from '@/hooks/useClientListWithSessions';
import { ClientTableRow } from './ClientTableRow';

interface ClientTableProps {
  clients: ClientWithSessions[];
  loading: boolean;
  getClientPaymentStatus: (client: ClientWithSessions) => string;
  handleDeleteClient: (clientId: string) => void;
}

export const ClientTable: React.FC<ClientTableProps> = ({ 
  clients, 
  loading, 
  getClientPaymentStatus, 
  handleDeleteClient 
}) => {
  return (
    <div className="rounded-md border border-border bg-card dark:bg-gray-800 dark:border-gray-600">
      <Table>
        <TableHeader className="bg-muted/50 dark:bg-gray-700">
          <TableRow className="border-b border-border hover:bg-muted/70 dark:border-gray-600 dark:hover:bg-gray-600">
            <TableHead className="text-card-foreground font-semibold dark:text-gray-100">
              Cliente
            </TableHead>
            <TableHead className="text-card-foreground font-semibold dark:text-gray-100">
              Último Serviço
            </TableHead>
            <TableHead className="text-card-foreground font-semibold dark:text-gray-100">
              Valor
            </TableHead>
            <TableHead className="text-card-foreground font-semibold dark:text-gray-100">
              Status Pagamento
            </TableHead>
            <TableHead className="text-card-foreground font-semibold dark:text-gray-100">
              Fotos
            </TableHead>
            <TableHead className="text-right text-card-foreground font-semibold dark:text-gray-100">
              Ações
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground dark:text-gray-400">
                Carregando...
              </TableCell>
            </TableRow>
          ) : clients.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center py-8 text-muted-foreground dark:text-gray-400">
                Nenhum cliente encontrado
              </TableCell>
            </TableRow>
          ) : (
            clients.map((client) => (
              <ClientTableRow
                key={client.id}
                client={client}
                paymentStatus={getClientPaymentStatus(client)}
                onDelete={handleDeleteClient}
              />
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}; 