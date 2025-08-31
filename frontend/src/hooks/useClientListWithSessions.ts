import { useState, useEffect, useCallback, useMemo } from "react";
import { ApiService } from "@/services/api";
import { PaymentStatus } from "@/types";

export interface ClientWithSessions {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
  sessions?: Array<{
    id: string;
    createdAt: string;
    status: string;
    serviceType: string;
    photoDeliveryStatus: string;
    payment?: {
      amount: number;
      status: string;
      method: string;
      dueDate?: string;
    };
  }>;
  payments?: Array<{
    id: string;
    amount: number;
    status: string;
    method: string;
    dueDate?: string;
  }>;
}

export const useClientListWithSessions = () => {
  const [clients, setClients] = useState<ClientWithSessions[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await ApiService.getAllClients(1, 50);
        setClients(response.clients || []);
      } catch (error) {
        console.error("Erro ao carregar clientes:", error);
        setClients([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  const formatDate = useCallback((dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR");
  }, []);

  const getClientPaymentStatus = useCallback((client: ClientWithSessions) => {
    const lastSession = client.sessions?.[0];
    const lastPayment = client.payments?.[0] || lastSession?.payment;

    if (!lastPayment) {
      return "no_payment";
    }

    if (lastPayment.status === PaymentStatus.COMPLETED) {
      return "paid";
    }

    if (lastPayment.status === PaymentStatus.PENDING) {
      if (lastPayment.dueDate && new Date(lastPayment.dueDate) < new Date()) {
        return "overdue";
      }
      return "pending";
    }

    return "other";
  }, []);

  const handleDeleteClient = useCallback(async (clientId: string) => {
    if (
      window.confirm(
        "Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita."
      )
    ) {
      try {
        await ApiService.deleteClient(clientId);
        setClients((clients) =>
          clients.filter((client) => client.id !== clientId)
        );
      } catch (error) {
        console.error("Erro ao excluir cliente:", error);
        alert("Erro ao excluir cliente. Tente novamente.");
      }
    }
  }, []);

  const handleSearchChange = useCallback((term: string) => {
    setSearchTerm(term);
  }, []);

  const handleServiceFilterChange = useCallback((filter: string) => {
    setServiceFilter(filter);
  }, []);

  const handleStatusFilterChange = useCallback((filter: string) => {
    setStatusFilter(filter);
  }, []);

  // Filtrar clientes baseado nos filtros
  const filteredClients = useMemo(() => {
    return clients.filter((client) => {
      const matchesSearch =
        `${client.firstName} ${client.lastName}`
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        client.email.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesService =
        serviceFilter === "all" ||
        client.sessions?.some(
          (session) => session.serviceType === serviceFilter
        );

      const paymentStatus = getClientPaymentStatus(client);
      const matchesStatus =
        statusFilter === "all" || paymentStatus === statusFilter;

      return matchesSearch && matchesService && matchesStatus;
    });
  }, [
    clients,
    searchTerm,
    serviceFilter,
    statusFilter,
    getClientPaymentStatus,
  ]);

  return {
    clients,
    loading,
    searchTerm,
    serviceFilter,
    statusFilter,
    filteredClients,
    handleSearchChange,
    handleServiceFilterChange,
    handleStatusFilterChange,
    handleDeleteClient,
    formatDate,
    getClientPaymentStatus,
  };
};
