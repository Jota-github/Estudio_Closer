import { useState, useEffect, useCallback, useMemo } from "react";
import { ApiService } from "@/services/api";
import { Session, ServiceType, Client } from "@/types";

export const useServiceList = () => {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filter states
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [serviceFilter, setServiceFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const itemsPerPage = 10;

  // Load data
  const loadSessions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const [sessionsResponse, clientsResponse] = await Promise.all([
        ApiService.getAllSessions(),
        ApiService.getAllClients(1, 1000), // Load all clients for names
      ]);

      // Handle sessions response
      let sessionsData: Session[] = [];
      if (Array.isArray(sessionsResponse)) {
        sessionsData = sessionsResponse;
      } else if (
        sessionsResponse.sessions &&
        Array.isArray(sessionsResponse.sessions)
      ) {
        sessionsData = sessionsResponse.sessions;
      } else if (
        sessionsResponse.data &&
        Array.isArray(sessionsResponse.data)
      ) {
        sessionsData = sessionsResponse.data;
      }

      // Handle clients response
      let clientsData: Client[] = [];
      if (Array.isArray(clientsResponse)) {
        clientsData = clientsResponse;
      } else if (
        clientsResponse.clients &&
        Array.isArray(clientsResponse.clients)
      ) {
        clientsData = clientsResponse.clients;
      } else if (clientsResponse.data && Array.isArray(clientsResponse.data)) {
        clientsData = clientsResponse.data;
      }

      setSessions(sessionsData);
      setClients(clientsData);
    } catch (error) {
      console.error("Erro ao carregar sessões:", error);
      setError("Erro ao carregar dados. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Filter sessions
  const filteredSessions = useMemo(() => {
    let filtered = sessions;

    // Filter by status
    if (statusFilter !== "all") {
      filtered = filtered.filter((session) => session.status === statusFilter);
    }

    // Filter by service type
    if (serviceFilter !== "all") {
      filtered = filtered.filter(
        (session) => session.serviceType === serviceFilter
      );
    }

    // Filter by date
    if (dateFilter !== "all") {
      const today = new Date();
      const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
      const oneMonthAgo = new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000);

      filtered = filtered.filter((session) => {
        if (!session.createdAt) return true;
        const sessionDate = new Date(session.createdAt);

        switch (dateFilter) {
          case "week":
            return sessionDate >= oneWeekAgo;
          case "month":
            return sessionDate >= oneMonthAgo;
          case "today":
            return sessionDate.toDateString() === today.toDateString();
          default:
            return true;
        }
      });
    }

    // Filter by search term
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter((session) => {
        const client = clients.find((c) => c.id === session.clientId);
        const clientName = client?.name
          ? `${client.name.firstName} ${client.name.lastName}`.toLowerCase()
          : "";

        return (
          clientName.includes(search) ||
          session.serviceType.toLowerCase().includes(search) ||
          session.status.toLowerCase().includes(search)
        );
      });
    }

    return filtered;
  }, [sessions, clients, statusFilter, serviceFilter, dateFilter, searchTerm]);

  // Paginated sessions
  const paginatedSessions = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const totalPages = Math.ceil(filteredSessions.length / itemsPerPage);

    setTotalPages(totalPages);

    return filteredSessions.slice(startIndex, endIndex);
  }, [filteredSessions, currentPage, itemsPerPage]);

  // Get client name by ID
  const getClientName = useCallback(
    (clientId: string) => {
      const client = clients.find((c) => c.id === clientId);
      return client?.name
        ? `${client.name.firstName} ${client.name.lastName}`
        : "Cliente não encontrado";
    },
    [clients]
  );

  // Get client by ID
  const getClient = useCallback(
    (clientId: string) => {
      return clients.find((c) => c.id === clientId);
    },
    [clients]
  );

  // Handle filter changes
  const handleStatusFilterChange = useCallback((status: string) => {
    setStatusFilter(status);
    setCurrentPage(1);
  }, []);

  const handleServiceFilterChange = useCallback((service: string) => {
    setServiceFilter(service);
    setCurrentPage(1);
  }, []);

  const handleDateFilterChange = useCallback((date: string) => {
    setDateFilter(date);
    setCurrentPage(1);
  }, []);

  const handleSearchChange = useCallback((term: string) => {
    setSearchTerm(term);
    setCurrentPage(1);
  }, []);

  // Handle page change
  const handlePageChange = useCallback(
    (page: number) => {
      if (page >= 1 && page <= totalPages) {
        setCurrentPage(page);
      }
    },
    [totalPages]
  );

  // Clear all filters
  const clearFilters = useCallback(() => {
    setStatusFilter("all");
    setServiceFilter("all");
    setDateFilter("all");
    setSearchTerm("");
    setCurrentPage(1);
  }, []);

  // Delete session
  const deleteSession = useCallback(
    async (sessionId: string) => {
      if (
        !window.confirm(
          "Deseja excluir esta sessão? Esta ação não pode ser desfeita."
        )
      ) {
        return;
      }

      try {
        setError("Funcionalidade de exclusão não implementada ainda.");
        // await ApiService.deleteSession(sessionId);
        // await loadSessions(); // Reload data
      } catch (error) {
        console.error("Erro ao excluir sessão:", error);
        setError("Erro ao excluir sessão. Tente novamente.");
      }
    },
    [loadSessions]
  );

  // Refresh data
  const refresh = useCallback(() => {
    loadSessions();
  }, [loadSessions]);

  // Initial load
  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  return {
    sessions: paginatedSessions,
    allSessions: filteredSessions,
    clients,
    loading,
    error,
    statusFilter,
    serviceFilter,
    dateFilter,
    searchTerm,
    currentPage,
    totalPages,
    getClientName,
    getClient,
    handleStatusFilterChange,
    handleServiceFilterChange,
    handleDateFilterChange,
    handleSearchChange,
    handlePageChange,
    clearFilters,
    deleteSession,
    refresh,
    setError,
  };
};
