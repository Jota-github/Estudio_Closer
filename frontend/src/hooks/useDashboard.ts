import { useState, useEffect, useCallback } from 'react';
import { ApiService } from '@/services/api';

interface DashboardStats {
  totalClients: number;
  newClientsThisMonth: number;
  pendingAmount: number;
  pendingSessions: number;
  sessionsThisMonth: number;
  totalSessions: number;
  deliveredPhotos: number;
  pendingPhotos: number;
  totalRevenue: number;
}

export const useDashboard = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const dashboardStats = await ApiService.getDashboardStats();
      setStats(dashboardStats);
    } catch (err: any) {
      console.error('Erro ao carregar estatísticas:', err);
      setError(err.response?.data?.message || 'Erro ao carregar estatísticas');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const refresh = useCallback(() => {
    fetchStats();
  }, [fetchStats]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Utility functions for formatting
  const formatCurrency = useCallback((value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  }, []);

  const formatPlural = useCallback((count: number, singular: string, plural: string) => {
    return count !== 1 ? plural : singular;
  }, []);

  // Computed values for stats descriptions
  const statsDescriptions = {
    newClients: `${stats?.newClientsThisMonth || 0} novo${formatPlural(stats?.newClientsThisMonth || 0, '', 's')} este mês`,
    pendingSessions: `${stats?.pendingSessions || 0} serviço${formatPlural(stats?.pendingSessions || 0, '', 's')} pendente${formatPlural(stats?.pendingSessions || 0, '', 's')}`,
    totalSessions: `Total de ${stats?.totalSessions || 0} sessões`,
    pendingPhotos: `${stats?.pendingPhotos || 0} pendente${formatPlural(stats?.pendingPhotos || 0, '', 's')} de entrega`,
  };

  return {
    stats,
    loading,
    error,
    statsDescriptions,
    formatCurrency,
    refresh,
    clearError,
  };
}; 