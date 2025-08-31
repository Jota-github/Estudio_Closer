import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { ApiService } from "@/services/api";
import { PaymentStatus, PaymentMethod, Client, Session } from "@/types";

interface PaymentFormData {
  clientId: string;
  sessionId: string;
  amount: string;
  currency: string;
  status: PaymentStatus;
  method: string;
  dueDate: string;
  installments: string; // months for credit card
}

const INITIAL_FORM_DATA: PaymentFormData = {
  clientId: "",
  sessionId: "",
  amount: "",
  currency: "BRL",
  status: PaymentStatus.PENDING,
  method: "",
  dueDate: "",
  installments: "1",
};

export const usePaymentForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<PaymentFormData>(INITIAL_FORM_DATA);
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState<Client[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<Session[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Auto-fill from URL params
  useEffect(() => {
    const { sessionId, clientId, amount } = router.query;
    if (sessionId || clientId || amount) {
      setFormData((prev) => ({
        ...prev,
        sessionId: (sessionId as string) || "",
        clientId: (clientId as string) || "",
        amount: (amount as string) || "",
      }));
    }
  }, [router.query]);

  // Load initial data
  useEffect(() => {
    loadClients();
    loadSessions();
  }, []);

  // Filter sessions by client
  useEffect(() => {
    if (formData.clientId) {
      const clientSessions = sessions.filter(
        (session: Session) => session.clientId === formData.clientId
      );
      setFilteredSessions(clientSessions);
    } else {
      setFilteredSessions([]);
    }
  }, [formData.clientId, sessions]);

  const loadClients = async () => {
    try {
      const response = await ApiService.getAllClients(1, 100);
      let clientsData = Array.isArray(response)
        ? response
        : response.clients || response.data || [];
      setClients(clientsData);
    } catch (error) {
      console.error("Erro ao carregar clientes:", error);
      setError("Erro ao carregar clientes");
    }
  };

  const loadSessions = async () => {
    try {
      const response = await ApiService.getAllSessions();
      let sessionsData = Array.isArray(response)
        ? response
        : response.sessions || response.data || [];
      setSessions(sessionsData);
    } catch (error) {
      console.error("Erro ao carregar sessões:", error);
      setError("Erro ao carregar sessões");
    }
  };

  const validateForm = (): boolean => {
    if (!formData.clientId) {
      setError("Cliente é obrigatório");
      return false;
    }
    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      setError("Valor deve ser maior que zero");
      return false;
    }
    if (!formData.method) {
      setError("Método de pagamento é obrigatório");
      return false;
    }
    if (formData.dueDate && new Date(formData.dueDate) < new Date()) {
      if (
        !window.confirm(
          "A data de vencimento é anterior à data atual. Deseja continuar?"
        )
      ) {
        return false;
      }
    }
    return true;
  };

  const handleInputChange = useCallback(
    (name: string, value: string) => {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      if (name === "clientId") {
        setFormData((prev) => ({
          ...prev,
          sessionId: "",
        }));
      }

      // Auto-fill amount if session is selected
      if (name === "sessionId" && value) {
        const selectedSession = sessions.find((s) => s.id === value);
        if (selectedSession?.price && !formData.amount) {
          setFormData((prev) => ({
            ...prev,
            amount: selectedSession.price?.toString() || "",
          }));
        }
      }

      // Clear errors when user starts typing
      if (error) {
        setError(null);
      }
    },
    [formData.amount, sessions, error]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm()) {
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const paymentData = {
          clientId: formData.clientId,
          sessionId: formData.sessionId || undefined,
          amount: parseFloat(formData.amount),
          currency: formData.currency,
          status: formData.status,
          method: formData.method,
          dueDate: formData.dueDate || undefined,
          installments:
            formData.method === PaymentMethod.CREDIT_CARD
              ? parseInt(formData.installments || "1")
              : undefined,
        };

        await ApiService.createPayment(paymentData);
        setSuccess("Pagamento registrado com sucesso! Redirecionando...");

        // Fire a UI toast notification specifically for credit card payments
        try {
          if (formData.method === PaymentMethod.CREDIT_CARD) {
            const { toast } = await import("@/components/ui/use-toast");
            toast({
              title: "Pagamento no cartão registrado",
              description: `Valor R$ ${parseFloat(formData.amount).toFixed(2)}${
                parseInt(formData.installments || "1") > 1
                  ? ` em ${formData.installments}x`
                  : ""
              }.`,
            });
          }
        } catch {}

        // Reset form
        setFormData(INITIAL_FORM_DATA);

        setTimeout(() => {
          router.push("/servicos");
        }, 2000);
      } catch (error: any) {
        console.error("Erro ao registrar pagamento:", error);
        setError(
          error.message || "Erro ao registrar pagamento. Tente novamente."
        );
      } finally {
        setLoading(false);
      }
    },
    [formData, router]
  );

  const handleCancel = useCallback(() => {
    if (
      window.confirm(
        "Deseja cancelar o registro? Todos os dados serão perdidos."
      )
    ) {
      router.push("/servicos");
    }
  }, [router]);

  const getClientName = useCallback((client: Client) => {
    return client.name
      ? `${client.name.firstName} ${client.name.lastName}`
      : "Cliente sem nome";
  }, []);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  return {
    formData,
    loading,
    clients,
    filteredSessions,
    error,
    success,
    handleInputChange,
    handleSubmit,
    handleCancel,
    getClientName,
    clearMessages,
  };
};
