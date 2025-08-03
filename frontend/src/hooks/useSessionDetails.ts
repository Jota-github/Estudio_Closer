import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { ApiService } from '@/services/api';
import { Session, PaymentStatus } from '@/types';

interface SessionWithDetails extends Session {
  client?: {
    id: string;
    name: {
      firstName: string;
      lastName: string;
    };
    email: string;
    phone: string;
  };
  payment?: {
    id: string;
    amount: number;
    status: PaymentStatus;
    method: string;
    dueDate?: string;
    createdAt?: string;
  };
}

export const useSessionDetails = () => {
  const router = useRouter();
  const { id } = router.query;
  
  const [session, setSession] = useState<SessionWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id && typeof id === 'string') {
      fetchSessionDetails(id);
    }
  }, [id]);

  const fetchSessionDetails = async (sessionId: string) => {
    try {
      setLoading(true);
      setError(null);
      
      const sessionData = await ApiService.getSessionById(sessionId);
      setSession(sessionData);
    } catch (error: any) {
      console.error('Erro ao carregar detalhes da sessão:', error);
      setError('Não foi possível carregar os detalhes da sessão.');
    } finally {
      setLoading(false);
    }
  };

  const goBack = () => {
    router.push('/servicos');
  };

  const editSession = () => {
    if (session?.id) {
      router.push(`/edit-session/${session.id}`);
    }
  };

  const getClientName = (client: SessionWithDetails['client']) => {
    if (!client?.name) return 'Cliente não informado';
    return `${client.name.firstName} ${client.name.lastName}`;
  };

  return {
    session,
    loading,
    error,
    goBack,
    editSession,
    getClientName,
    refresh: () => {
      if (id && typeof id === 'string') {
        fetchSessionDetails(id);
      }
    }
  };
}; 