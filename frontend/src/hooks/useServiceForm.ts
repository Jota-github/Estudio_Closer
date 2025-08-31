import { useState, useMemo, useCallback, useEffect } from "react";
import { useRouter } from "next/router";
import { PaymentMethod, PaymentStatus, ServiceType } from "@/types";
import serviceTypeDefaults from "@/utils/service.type.defaults";
import { ApiService } from "@/services/api";
import {
  calculateInstallmentValues,
  calculateServiceTotal,
} from "@/utils/payment.utils";

interface FormData {
  clientId: string;
  serviceType: string;
  packageName: string;
  qtdFotos: string;
  valor: string;
  desconto: string;
  observacoes: string;
  fotosEntregues: boolean;
  paymentMethod: PaymentMethod;
  installments: number;
  paymentStatus: PaymentStatus;
  interestRate: number;
  serviceDate: string;
  isServiceToday: boolean;
}

const INITIAL_STATE: FormData = {
  clientId: "",
  serviceType: "",
  packageName: "",
  qtdFotos: "",
  valor: "",
  desconto: "",
  observacoes: "",
  fotosEntregues: false,
  paymentMethod: PaymentMethod.PIX,
  installments: 1,
  paymentStatus: PaymentStatus.PENDING,
  interestRate: 2.5,
  serviceDate: new Date().toISOString().split("T")[0],
  isServiceToday: true,
};

export const useServiceForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
  const [isLoading, setIsLoading] = useState(false);
  const [availablePackages, setAvailablePackages] = useState<
    Array<{ nome: string; valor: string; qtdFotos: string }>
  >([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleInputChange = useCallback((field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: field === "installments" ? parseInt(value as string) : value,
    }));
  }, []);

  const handleServiceTypeChange = useCallback((serviceType: string) => {
    const serviceDefaults = serviceTypeDefaults.find(
      (s) => s.type === serviceType
    );

    if (serviceDefaults && serviceDefaults.pacotes.length > 0) {
      setAvailablePackages(serviceDefaults.pacotes);
      const firstPackage = serviceDefaults.pacotes[0];
      setFormData((prev) => ({
        ...prev,
        serviceType,
        packageName: firstPackage.nome,
        valor: firstPackage.valor,
        qtdFotos:
          firstPackage.qtdFotos === "ILIMITADAS"
            ? "999"
            : firstPackage.qtdFotos,
      }));
    } else {
      setAvailablePackages([]);
      setFormData((prev) => ({
        ...prev,
        serviceType,
        packageName: "",
        valor: "",
        qtdFotos: "",
      }));
    }
  }, []);

  const handlePackageChange = useCallback(
    (packageName: string) => {
      const selectedPackage = availablePackages.find(
        (p) => p.nome === packageName
      );

      if (selectedPackage) {
        setFormData((prev) => ({
          ...prev,
          packageName,
          valor: selectedPackage.valor,
          qtdFotos:
            selectedPackage.qtdFotos === "ILIMITADAS"
              ? "999"
              : selectedPackage.qtdFotos,
        }));
      }
    },
    [availablePackages]
  );

  const totalValue = useMemo(() => {
    return calculateServiceTotal(formData.valor, formData.desconto);
  }, [formData.valor, formData.desconto]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.clientId || !formData.serviceType || !formData.valor) {
      alert(
        "Por favor, preencha os campos obrigatórios: Cliente, Tipo de Serviço e Valor."
      );
      return;
    }

    setIsLoading(true);
    try {
      // Criar sessão
      const sessionData = {
        status: "REALIZADA",
        serviceType: formData.serviceType,
        photoDeliveryStatus: formData.fotosEntregues
          ? "DELIVERED"
          : "NOT_DELIVERED",
        clientId: formData.clientId,
      };

      const session = await ApiService.createSession(sessionData);

      // Criar pagamento(s)
      const installmentsNum =
        typeof formData.installments === "string"
          ? parseInt(formData.installments)
          : formData.installments;

      if (
        formData.paymentMethod === PaymentMethod.CREDIT_CARD &&
        installmentsNum > 1
      ) {
        // Múltiplos pagamentos para parcelamento
        const installmentValues = calculateInstallmentValues(
          totalValue,
          installmentsNum,
          formData.interestRate
        );
        const serviceDate = new Date(formData.serviceDate + "T00:00:00");

        for (let i = 0; i < installmentsNum; i++) {
          const dueDate = new Date(serviceDate);
          dueDate.setMonth(serviceDate.getMonth() + i + 1);

          const paymentData = {
            amount: installmentValues[i],
            currency: "BRL",
            status: i === 0 ? formData.paymentStatus : PaymentStatus.PENDING,
            method: formData.paymentMethod,
            dueDate: dueDate.toISOString().split("T")[0],
            clientId: formData.clientId,
            sessionId: session.id,
          };

          await ApiService.createPayment(paymentData);
          // Show toast for each credit card payment registered
          try {
            const { toast } = await import("@/components/ui/use-toast");
            toast({
              title: "Pagamento no cartão registrado",
              description: `Parcela ${
                i + 1
              }/${installmentsNum} no valor de R$ ${installmentValues[
                i
              ].toFixed(2)}.`,
            });
          } catch {}
        }
      } else {
        // Pagamento único
        const serviceDate = new Date(formData.serviceDate + "T00:00:00");
        const dueDate = new Date(serviceDate);
        dueDate.setMonth(serviceDate.getMonth() + 1);

        const paymentData = {
          amount: totalValue,
          currency: "BRL",
          status: formData.paymentStatus,
          method: formData.paymentMethod,
          dueDate: dueDate.toISOString().split("T")[0],
          clientId: formData.clientId,
          sessionId: session.id,
        };

        await ApiService.createPayment(paymentData);
      }

      alert("Sessão e pagamento(s) registrados com sucesso!");
      router.push("/servicos");
    } catch (error) {
      console.error("Erro ao registrar sessão:", error);
      alert("Erro ao registrar sessão. Verifique os dados e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  return {
    formData,
    isLoading,
    availablePackages,
    totalValue,
    isClient,
    handleInputChange,
    handleServiceTypeChange,
    handlePackageChange,
    handleSubmit,
  };
};
