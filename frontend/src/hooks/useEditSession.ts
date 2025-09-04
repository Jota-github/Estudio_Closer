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

  // Calcular valores pagos e reembolsados
  const totalPaid =
    (session as any)?.payments
      ?.filter((p: any) => p.status === "COMPLETED")
      ?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;
  const totalRefunded =
    (session as any)?.payments
      ?.filter((p: any) => p.status === "REFUNDED")
      ?.reduce((sum: number, p: any) => sum + (p.amount || 0), 0) || 0;
  const refundableRemaining = Math.max(0, totalPaid - totalRefunded);

  const handleRefund = useCallback(async () => {
    if (!session) return;
    if (!session.id) return;

    if (
      !window.confirm(
        "Confirmar reembolso total? O valor recebido será estornado e a sessão marcada como REEMBOLSADO."
      )
    ) {
      return;
    }

    try {
      setRefunding(true);
      setError(null);
      setSuccess(null);

      // 1) Criar um pagamento de reembolso com o valor total pago
      const totalPaidAmount = totalPaid;

      if (totalPaidAmount > 0) {
        // Descobrir método e moeda do último pagamento concluído
        const lastCompleted = (session as any)?.payments?.find(
          (p: any) => p.status === "COMPLETED"
        );
        const method = lastCompleted?.method || "PIX";
        const currency = "BRL";

        await ApiService.createPayment({
          amount: totalPaidAmount,
          currency,
          status: "REFUNDED",
          method,
          clientId: (session as any)?.clientId,
          sessionId: session.id,
        });
      }

      // 2) Marcar sessão como REFUNDED
      await ApiService.updateSessionStatus(id as string, "REFUNDED");

      // 3) Feedback
      setSuccess(
        "Reembolso total processado com sucesso. Sessão marcada como REEMBOLSADO."
      );
      await fetchSessionDetails();
    } catch (err: any) {
      console.error("Erro ao processar reembolso:", err);
      setError(err?.message || "Erro ao processar reembolso.");
    } finally {
      setRefunding(false);
    }
  }, [id, session, totalPaid, fetchSessionDetails]);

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
    canRefund,
  };
};
