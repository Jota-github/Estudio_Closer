import { useState, useEffect, useCallback, useMemo } from 'react';
import { ApiService } from '@/services/api';
import { Client } from '@/types';

export const useClientList = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedClients, setSelectedClients] = useState<Set<string>>(new Set());

  const itemsPerPage = 12;

  // Load clients data
  const loadClients = useCallback(async (page: number = 1) => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await ApiService.getAllClients(page, itemsPerPage);
      
      // Handle different response structures
      let clientsData: Client[] = [];
      let total = 0;
      
      if (response.clients && Array.isArray(response.clients)) {
        clientsData = response.clients;
        total = response.total || response.clients.length;
      } else if (Array.isArray(response)) {
        clientsData = response;
        total = response.length;
      } else if (response.data && Array.isArray(response.data)) {
        clientsData = response.data;
        total = response.total || response.data.length;
      }

      setClients(clientsData);
      setTotalPages(Math.ceil(total / itemsPerPage));
      setCurrentPage(page);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      setError('Erro ao carregar clientes. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [itemsPerPage]);

  // Filter clients based on search term
  const filteredClients = useMemo(() => {
    if (!searchTerm.trim()) return clients;
    
    return clients.filter(client => {
      const fullName = client.name 
        ? `${client.name.firstName} ${client.name.lastName}`.toLowerCase()
        : '';
      const email = client.email?.toLowerCase() || '';
      const phone = client.phone?.toLowerCase() || '';
      const search = searchTerm.toLowerCase();
      
      return fullName.includes(search) || 
             email.includes(search) || 
             phone.includes(search);
    });
  }, [clients, searchTerm]);

  // Handle search
  const handleSearch = useCallback((term: string) => {
    setSearchTerm(term);
    setCurrentPage(1); // Reset to first page when searching
  }, []);

  // Handle page change
  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= totalPages) {
      loadClients(page);
    }
  }, [totalPages, loadClients]);

  // Handle client selection
  const handleClientSelect = useCallback((clientId: string) => {
    setSelectedClients(prev => {
      const newSet = new Set(prev);
      if (newSet.has(clientId)) {
        newSet.delete(clientId);
      } else {
        newSet.add(clientId);
      }
      return newSet;
    });
  }, []);

  // Select all clients
  const handleSelectAll = useCallback(() => {
    if (selectedClients.size === filteredClients.length) {
      setSelectedClients(new Set());
    } else {
      setSelectedClients(new Set(filteredClients.map(client => client.id)));
    }
  }, [selectedClients.size, filteredClients]);

  // Clear selection
  const clearSelection = useCallback(() => {
    setSelectedClients(new Set());
  }, []);

  // Delete selected clients
  const deleteSelectedClients = useCallback(async () => {
    if (selectedClients.size === 0) return;
    
    if (!window.confirm(`Deseja excluir ${selectedClients.size} cliente(s)? Esta ação não pode ser desfeita.`)) {
      return;
    }

    try {
      setLoading(true);
      const deletePromises = Array.from(selectedClients).map(clientId => 
        ApiService.deleteClient(clientId)
      );
      
      await Promise.all(deletePromises);
      
      // Reload clients after deletion
      await loadClients(currentPage);
      clearSelection();
    } catch (error) {
      console.error('Erro ao excluir clientes:', error);
      setError('Erro ao excluir clientes. Tente novamente.');
    } finally {
      setLoading(false);
    }
  }, [selectedClients, currentPage, loadClients, clearSelection]);

  // Get client full name
  const getClientName = useCallback((client: Client) => {
    return client.name 
      ? `${client.name.firstName} ${client.name.lastName}`
      : 'Nome não informado';
  }, []);

  // Refresh data
  const refresh = useCallback(() => {
    loadClients(currentPage);
  }, [loadClients, currentPage]);

  // Initial load
  useEffect(() => {
    loadClients(1);
  }, [loadClients]);

  return {
    clients: filteredClients,
    loading,
    error,
    searchTerm,
    currentPage,
    totalPages,
    selectedClients,
    handleSearch,
    handlePageChange,
    handleClientSelect,
    handleSelectAll,
    clearSelection,
    deleteSelectedClients,
    getClientName,
    refresh,
    setError,
  };
}; 