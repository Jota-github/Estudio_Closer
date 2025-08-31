import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/router";
import { ApiService } from "@/services/api";
import { Session } from "@/types";

interface EditSessionFormData {
  status: string;
  photoDeliveryStatus: string;
}

export const useEditSession = () => {
  const router = useRouter();
  const { id } = router.query;

  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [refunding, setRefunding] = useState(false);
  const [refundAmount, setRefundAmount] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState<EditSessionFormData>({
    status: "",
    photoDeliveryStatus: "",
  });

  const fetchSessionDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ApiService.getSessionById(id as string);
      setSession(response);

      // Populate form with current data
      setFormData({
        status: response.status || "",
        photoDeliveryStatus: response.photoDeliveryStatus || "",
      });
    } catch (error) {
      console.error("Erro ao carregar detalhes da sessão:", error);
      setError("Erro ao carregar os detalhes da sessão.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (id) {
      fetchSessionDetails();
    }
  }, [id, fetchSessionDetails]);

  const handleInputChange = useCallback(
    (name: string, value: string) => {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      // Clear messages when user starts editing
      if (error || success) {
        setError(null);
        setSuccess(null);
      }
    },
    [error, success]
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setSaving(true);
      setError(null);
      setSuccess(null);

      try {
        // Update session status if changed
        if (formData.status !== session?.status) {
          await ApiService.updateSessionStatus(id as string, formData.status);
        }

        // Update photo delivery status if changed
        if (formData.photoDeliveryStatus !== session?.photoDeliveryStatus) {
          await ApiService.updateSessionPhotoDeliveryStatus(
            id as string,
            formData.photoDeliveryStatus
          );
        }

        setSuccess("Sessão atualizada com sucesso!");

        setTimeout(() => {
          router.push(`/servicos/${id}`);
        }, 2000);
      } catch (error: any) {
        console.error("Erro ao atualizar sessão:", error);
        setError(error.message || "Erro ao atualizar sessão. Tente novamente.");
      } finally {
        setSaving(false);
      }
    },
    [formData, session, id, router]
  );

  const handleRefund = useCallback(async () => {
    if (!session) return;
    if (!session.id) return;

    if (
      !window.confirm(
        "Confirmar devolução? O valor recebido será estornado e a sessão marcada como REFUNDED."
      )
    ) {
      return;
    }

    try {
      setRefunding(true);
      setError(null);
      setSuccess(null);

      // 1) Marcar pagamento como REFUNDED (se existir)
      if ((session as any).payments && (session as any).payments[0]) {
        const payment = (session as any).payments[0];
        await ApiService.updatePaymentStatus(payment.id, "REFUNDED");
      }

      // 2) Marcar sessão como REFUNDED
      await ApiService.updateSessionStatus(id as string, "REFUNDED");

      // 3) Feedback
      setSuccess("Devolução processada com sucesso.");
      await fetchSessionDetails();
    } catch (err: any) {
      console.error("Erro ao processar devolução:", err);
      setError(err?.message || "Erro ao processar devolução.");
    } finally {
      setRefunding(false);
    }
  }, [id, session, fetchSessionDetails]);

  const totalPaid =
    (session as any)?.payments
      ?.filter((p: any) => p.status === "COMPLETED")
      ?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;
  const totalRefunded =
    (session as any)?.payments
      ?.filter((p: any) => p.status === "REFUNDED")
      ?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;
  const refundableRemaining = Math.max(0, totalPaid - totalRefunded);

  const handlePartialRefund = useCallback(async () => {
    if (!session?.id) return;
    const amountNumber = parseFloat(refundAmount.replace(",", "."));
    if (!amountNumber || amountNumber <= 0) {
      setError("Informe um valor de devolução válido.");
      return;
    }
    if (amountNumber > refundableRemaining) {
      setError("Valor de devolução maior que o disponível.");
      return;
    }

    if (
      !window.confirm(
        `Confirmar devolução parcial de R$ ${amountNumber.toFixed(2)}?`
      )
    ) {
      return;
    }

    try {
      setRefunding(true);
      setError(null);
      setSuccess(null);

      // Descobrir método e moeda padrão a partir do último pagamento concluído
      const lastCompleted = (session as any)?.payments?.find(
        (p: any) => p.status === "COMPLETED"
      );
      const method = lastCompleted?.method || "PIX";
      const currency = "BRL";

      await ApiService.createPayment({
        amount: amountNumber,
        currency,
        status: "REFUNDED",
        method,
        clientId: (session as any)?.clientId,
        sessionId: session.id,
      });

      // Se zerou o disponível, marca a sessão como REFUNDED
      if (amountNumber >= refundableRemaining) {
        await ApiService.updateSessionStatus(session.id, "REFUNDED");
      }

      setSuccess("Devolução registrada com sucesso.");
      setRefundAmount("");
      await fetchSessionDetails();
    } catch (err: any) {
      console.error("Erro ao processar devolução parcial:", err);
      setError(err?.message || "Erro ao processar devolução parcial.");
    } finally {
      setRefunding(false);
    }
  }, [refundAmount, refundableRemaining, session, fetchSessionDetails]);

  const canRefund =
    !!session && session.status !== "REFUNDED" && refundableRemaining > 0;

  const handleCancel = useCallback(() => {
    if (
      window.confirm(
        "Deseja cancelar a edição? Todas as alterações serão perdidas."
      )
    ) {
      router.push(`/servicos/${id}`);
    }
  }, [router, id]);

  const hasChanges = useCallback(() => {
    return (
      formData.status !== session?.status ||
      formData.photoDeliveryStatus !== session?.photoDeliveryStatus
    );
  }, [formData, session]);

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccess(null);
  }, []);

  return {
    session,
    formData,
    loading,
    saving,
    refunding,
    refundAmount,
    setRefundAmount,
    refundableRemaining,
    totalPaid,
    totalRefunded,
    error,
    success,
    sessionId: id,
    handleInputChange,
    handleSubmit,
    handleCancel,
    hasChanges,
    clearMessages,
    handleRefund,
    handlePartialRefund,
    canRefund,
  };
};
