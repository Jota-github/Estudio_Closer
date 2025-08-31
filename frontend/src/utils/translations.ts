// Traduções para status de pagamento
export const PaymentStatusTranslation = {
  PENDING: "Pendente",
  COMPLETED: "Pago",
  CANCELLED: "Cancelado",
  REFUNDED: "Reembolsado",
  PROCESSING: "Processando",
  FAILED: "Falhou",
} as const;

// Traduções para métodos de pagamento
export const PaymentMethodTranslation = {
  CREDIT_CARD: "Cartão de Crédito",
  DEBIT_CARD: "Cartão de Débito",
  PIX: "PIX",
  CASH: "Dinheiro",
  BANK_TRANSFER: "Transferência Bancária",
  BOLETO: "Boleto",
} as const;

// Traduções para status de sessão
export const SessionStatusTranslation = {
  PENDING: "Pendente",
  SCHEDULED: "Agendada",
  IN_PROGRESS: "Em Andamento",
  COMPLETED: "Concluída",
  CANCELLED: "Cancelada",
  RESCHEDULED: "Reagendada",
} as const;

// Traduções para tipos de serviço
export const ServiceTypeTranslation = {
  ENSAIO_GESTANTE: "Ensaio Gestante",
  ENSAIO_NEWBORN: "Ensaio Newborn",
  ENSAIO_FAMILIA: "Ensaio Família",
  ENSAIO_CASAL: "Ensaio Casal",
  ENSAIO_INDIVIDUAL: "Ensaio Individual",
  CASAMENTO: "Casamento",
  FORMATURA: "Formatura",
  ANIVERSARIO: "Aniversário",
  CORPORATIVO: "Corporativo",
} as const;

// Função helper para traduzir status de pagamento
export function translatePaymentStatus(status: string): string {
  return (
    PaymentStatusTranslation[status as keyof typeof PaymentStatusTranslation] ||
    status
  );
}

// Função helper para traduzir método de pagamento
export function translatePaymentMethod(method: string): string {
  return (
    PaymentMethodTranslation[method as keyof typeof PaymentMethodTranslation] ||
    method
  );
}

// Função helper para traduzir status de sessão
export function translateSessionStatus(status: string): string {
  return (
    SessionStatusTranslation[status as keyof typeof SessionStatusTranslation] ||
    status
  );
}

// Função helper para traduzir tipo de serviço
export function translateServiceType(serviceType: string): string {
  return (
    ServiceTypeTranslation[
      serviceType as keyof typeof ServiceTypeTranslation
    ] || serviceType
  );
}

// Função para obter cor do badge baseado no status de pagamento
export function getPaymentStatusColor(status: string): string {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return "bg-green-100 text-green-800 border-green-200";
    case "PENDING":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "CANCELLED":
      return "bg-red-100 text-red-800 border-red-200";
    case "REFUNDED":
      return "bg-purple-100 text-purple-800 border-purple-200";
    case "PROCESSING":
      return "bg-blue-100 text-blue-800 border-blue-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}

// Função para obter cor do badge baseado no status de sessão
export function getSessionStatusColor(status: string): string {
  switch (status?.toUpperCase()) {
    case "COMPLETED":
      return "bg-green-100 text-green-800 border-green-200";
    case "SCHEDULED":
      return "bg-blue-100 text-blue-800 border-blue-200";
    case "IN_PROGRESS":
      return "bg-orange-100 text-orange-800 border-orange-200";
    case "PENDING":
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case "CANCELLED":
      return "bg-red-100 text-red-800 border-red-200";
    case "RESCHEDULED":
      return "bg-purple-100 text-purple-800 border-purple-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
}
