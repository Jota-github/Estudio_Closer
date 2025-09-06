import React, { useState, useEffect, useCallback } from "react";
import Head from "next/head";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { ScrollHeader } from "../components/scroll-header";
import { Input } from "../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Alert, AlertDescription } from "../components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Search,
  Camera,
  MapPin,
  Edit,
  Eye,
  Plus,
  DollarSign,
  Package,
  CheckCircle,
  XCircle,
  Clock,
  AlertTriangle,
  CreditCard,
  TrendingUp,
} from "lucide-react";
import { EmptyState } from "../components/EmptyState";
import {
  SessionStatus,
  PhotoDeliveryStatus,
  ServiceType,
  Session,
  PaymentStatus,
  PaymentMethod,
} from "../types";
import {
  translatePaymentStatus,
  translatePaymentMethod,
  getPaymentStatusColor,
  getSessionStatusColor,
} from "../utils/translations";
import { formatCurrency, formatDate } from "../utils/utils";
import {
  getSessionStatusLabel,
  getPhotoDeliveryStatusColor,
  getPhotoDeliveryStatusLabel,
  getServiceTypeLabel,
  formatDateTime,
  getPaymentMethodLabel,
} from "../utils/helpers";
import { ApiService } from "../services/api";
import Link from "next/link";
import { PageFooter } from "../components/PageFooter";
import { SystemHeader } from "../components/SystemHeader";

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

const ServicosPage: React.FC = () => {
  const [sessions, setSessions] = useState<SessionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [photoStatusFilter, setPhotoStatusFilter] = useState("all");
  const [paymentStatusFilter, setPaymentStatusFilter] = useState("all");
  const [paymentMethodFilter, setPaymentMethodFilter] = useState("all");
  const [showAlert, setShowAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");
  const [alertType, setAlertType] = useState<"success" | "error">("success");
  const [creditCardPaymentsModalOpen, setCreditCardPaymentsModalOpen] =
    useState(false);
  const [creditCardPayments, setCreditCardPayments] = useState<any[]>([]);

  // Stats das sessões e pagamentos
  const [sessionStats, setSessionStats] = useState({
    totalSessions: 0,
    pendingDeliveries: 0,
    pendingPayments: 0,
    overduePay: 0,
    totalReceived: 0,
    totalPending: 0,
    avgPaymentValue: 0,
  });

  const fetchSessions = useCallback(async () => {
    try {
      setLoading(true);
      const filters = {
        serviceType:
          serviceFilter !== "all" ? (serviceFilter as ServiceType) : undefined,
        photoDeliveryStatus:
          photoStatusFilter !== "all"
            ? (photoStatusFilter as PhotoDeliveryStatus)
            : undefined,
        page: 1,
        limit: 100,
      };
      const response = await ApiService.getAllSessions(filters);

      // Handle both response structures (API response and mock data)
      let sessionsData;
      if (response.sessions) {
        // Real API response structure
        sessionsData = response.sessions;
      } else if (response.data) {
        // Mock data structure
        sessionsData = response.data;
      } else if (Array.isArray(response)) {
        // Direct array response
        sessionsData = response;
      } else {
        sessionsData = [];
      }

      // Mapear os dados para a estrutura esperada
      const mappedSessions = (
        Array.isArray(sessionsData) ? sessionsData : []
      ).map((session: any) => {
        // Para sessões com múltiplas parcelas de cartão, vamos mostrar um resumo
        let paymentToShow = null;
        let paymentSummary = null;

        if (session.payments && session.payments.length > 0) {
          // Verificar se tem parcelas de cartão
          const creditCardPayments = session.payments.filter(
            (p: any) => p.method === "CREDIT_CARD"
          );

          if (creditCardPayments.length > 1) {
            // Para cartão de crédito com parcelas, criar um resumo
            const totalPaid = creditCardPayments.filter(
              (p: any) => p.status === "COMPLETED"
            ).length;
            const totalInstallments = creditCardPayments[0].totalInstallments;
            const totalAmount = creditCardPayments.reduce(
              (sum: number, p: any) => sum + p.amount,
              0
            );

            paymentToShow = {
              ...creditCardPayments[0], // Usar a primeira parcela como base
              amount: totalAmount, // Mostrar valor total
              status: totalPaid === totalInstallments ? "COMPLETED" : "PENDING",
            };

            paymentSummary = {
              paid: totalPaid,
              total: totalInstallments,
              isInstallment: true,
            };
          } else {
            // Pagamento normal (não parcelado)
            paymentToShow = session.payments[0];
          }
        }

        return {
          ...session,
          client: session.client
            ? {
                id: session.client.id,
                name: {
                  firstName: session.client.firstName,
                  lastName: session.client.lastName,
                },
                email: session.client.email,
                phone: session.client.phone,
              }
            : undefined,
          payment: paymentToShow,
          paymentSummary,
        };
      });

      setSessions(mappedSessions);
    } catch (error) {
      console.error("Erro ao carregar sessões:", error);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, [serviceFilter, photoStatusFilter]);

  const calculateSessionStats = useCallback(() => {
    if (!Array.isArray(sessions)) {
      setSessionStats({
        totalSessions: 0,
        pendingDeliveries: 0,
        pendingPayments: 0,
        overduePay: 0,
        totalReceived: 0,
        totalPending: 0,
        avgPaymentValue: 0,
      });
      return;
    }

    const stats = sessions.reduce(
      (acc, session) => {
        acc.totalSessions++;

        if (
          session.photoDeliveryStatus === PhotoDeliveryStatus.NOT_DELIVERED ||
          session.photoDeliveryStatus === PhotoDeliveryStatus.PARTIAL_DELIVERED
        ) {
          acc.pendingDeliveries++;
        }

        // Check payment status
        if (session.payment) {
          if (session.payment.status === PaymentStatus.COMPLETED) {
            acc.totalReceived += session.payment.amount;
          } else if (session.payment.status === PaymentStatus.PENDING) {
            acc.pendingPayments++;
            acc.totalPending += session.payment.amount;

            // Check if payment is overdue
            if (
              session.payment.dueDate &&
              new Date(session.payment.dueDate) < new Date()
            ) {
              acc.overduePay++;
            }
          }
        } else {
          // Session without payment is considered pending
          acc.pendingPayments++;
        }

        return acc;
      },
      {
        totalSessions: 0,
        pendingDeliveries: 0,
        pendingPayments: 0,
        overduePay: 0,
        totalReceived: 0,
        totalPending: 0,
        avgPaymentValue: 0,
      }
    );

    // Calculate average payment value
    const totalPayments = sessions.filter(
      (s: SessionWithDetails) => s.payment
    ).length;
    const totalValue = stats.totalReceived + stats.totalPending;
    stats.avgPaymentValue = totalPayments > 0 ? totalValue / totalPayments : 0;

    setSessionStats(stats);
  }, [sessions]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  useEffect(() => {
    calculateSessionStats();
  }, [calculateSessionStats]);

  const fetchCreditCardPayments = async () => {
    try {
      const response = await ApiService.getCreditCardPayments();
      setCreditCardPayments(response);
    } catch (error) {
      console.error("Erro ao buscar pagamentos de cartão:", error);
      showNotification("Erro ao carregar pagamentos de cartão", "error");
    }
  };

  useEffect(() => {
    if (creditCardPaymentsModalOpen) {
      fetchCreditCardPayments();
    }
  }, [creditCardPaymentsModalOpen]);

  const showNotification = (message: string, type: "success" | "error") => {
    setAlertMessage(message);
    setAlertType(type);
    setShowAlert(true);
    setTimeout(() => setShowAlert(false), 5000);
  };

  const handleMarkPhotoAsDelivered = async (sessionId: string) => {
    try {
      await ApiService.updateSessionPhotoDeliveryStatus(
        sessionId,
        PhotoDeliveryStatus.DELIVERED
      );
      setSessions((prev) =>
        prev.map((session) =>
          session.id === sessionId
            ? {
                ...session,
                photoDeliveryStatus: PhotoDeliveryStatus.DELIVERED,
                updatedAt: new Date().toISOString(),
              }
            : session
        )
      );
      showNotification("Fotos marcadas como entregues com sucesso!", "success");
    } catch (error) {
      console.error("Erro ao marcar foto como entregue:", error);
      showNotification("Erro ao marcar fotos como entregues.", "error");
    }
  };

  const handleMarkPaymentAsCompleted = async (sessionId: string) => {
    try {
      const session = sessions.find((s) => s.id === sessionId);
      if (session?.payment) {
        await ApiService.updatePaymentStatus(
          session.payment.id,
          PaymentStatus.COMPLETED
        );
        setSessions((prev) =>
          prev.map((s) =>
            s.id === sessionId && s.payment
              ? {
                  ...s,
                  payment: { ...s.payment, status: PaymentStatus.COMPLETED },
                }
              : s
          )
        );
        showNotification("Pagamento marcado como concluído!", "success");
      }
    } catch (error) {
      console.error("Erro ao marcar pagamento como concluído:", error);
      showNotification("Erro ao atualizar status do pagamento.", "error");
    }
  };

  const getPaymentStatusIcon = (payment?: {
    status: PaymentStatus;
    dueDate?: string;
  }) => {
    if (!payment) {
      return <XCircle className="h-4 w-4 text-red-500" />;
    }

    switch (payment.status) {
      case PaymentStatus.COMPLETED:
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case PaymentStatus.PENDING:
        const isOverdue =
          payment.dueDate && new Date(payment.dueDate) < new Date();
        return isOverdue ? (
          <AlertTriangle className="h-4 w-4 text-red-500" />
        ) : (
          <Clock className="h-4 w-4 text-yellow-500" />
        );
      case PaymentStatus.CANCELLED:
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getPaymentStatusText = (payment?: {
    status: PaymentStatus;
    dueDate?: string;
  }) => {
    if (!payment) return "Sem pagamento";

    // Usar função de tradução em vez de switch manual
    const statusText = translatePaymentStatus(payment.status);

    // Verificar se está em atraso para pagamentos pendentes
    if (payment.status === PaymentStatus.PENDING) {
      const isOverdue =
        payment.dueDate && new Date(payment.dueDate) < new Date();
      return isOverdue ? "Em atraso" : statusText;
    }

    return statusText;
  };

  const filteredSessions = Array.isArray(sessions)
    ? sessions.filter((session: SessionWithDetails) => {
        const clientName = session.client?.name
          ? `${session.client.name.firstName} ${session.client.name.lastName}`.toLowerCase()
          : "";
        const serviceType = getServiceTypeLabel(
          session.serviceType
        ).toLowerCase();

        const searchMatch =
          searchTerm === "" ||
          clientName.includes(searchTerm.toLowerCase()) ||
          serviceType.includes(searchTerm.toLowerCase()) ||
          (session.client?.phone && session.client.phone.includes(searchTerm));

        const serviceMatch =
          serviceFilter === "all" || session.serviceType === serviceFilter;
        const photoMatch =
          photoStatusFilter === "all" ||
          session.photoDeliveryStatus === photoStatusFilter;

        const paymentMatch =
          paymentStatusFilter === "all" ||
          (!session.payment && paymentStatusFilter === "no_payment") ||
          session.payment?.status === paymentStatusFilter;

        const methodMatch =
          paymentMethodFilter === "all" ||
          session.payment?.method === paymentMethodFilter;

        return (
          searchMatch &&
          serviceMatch &&
          photoMatch &&
          paymentMatch &&
          methodMatch
        );
      })
    : [];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-page-moderno">
        <ScrollHeader />
        <main className="flex-1">
          <div className="container py-6">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Gerenciar Serviços - Closer</title>
        <meta
          name="description"
          content="Gerencie sessões fotográficas, pagamentos e entregas do Estudio Closer"
        />
      </Head>
      <SystemHeader
        title="Sessões & Pagamentos"
        subtitle="Gerencie suas sessões fotográficas e controle financeiro"
        showLogo={false}
      >
        <div className="painel-conteudo-moderno dark:painel-conteudo-moderno">
          <div className="container-painel">
            {/* Alert de notificações */}
            {showAlert && (
              <div className="mb-4">
                <Alert
                  className={
                    alertType === "success"
                      ? "border-green-500 bg-green-50"
                      : "border-red-500 bg-red-50"
                  }
                >
                  <div className="flex items-center">
                    {alertType === "success" ? (
                      <img
                        src="/images/sucesso.gif"
                        alt="Sucesso"
                        className="w-6 h-6 mr-2"
                      />
                    ) : (
                      <img
                        src="/images/alerta.gif"
                        alt="Alerta"
                        className="w-6 h-6 mr-2"
                      />
                    )}
                    <AlertDescription
                      className={
                        alertType === "success"
                          ? "text-green-800"
                          : "text-red-800"
                      }
                    >
                      {alertMessage}
                    </AlertDescription>
                  </div>
                </Alert>
              </div>
            )}

            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Link href="/servicos/adicionar">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Nova Sessão
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  onClick={() => setCreditCardPaymentsModalOpen(true)}
                  className="ml-2"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Pagamentos Cartão
                </Button>
              </div>
            </div>

            {/* Cards de Indicadores */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Sessões
                  </CardTitle>
                  <Camera className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-foreground">
                    {sessionStats.totalSessions}
                  </div>
                  <p className="text-xs text-muted-foreground">Registradas</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Fotos Pendentes
                  </CardTitle>
                  <Package className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    {sessionStats.pendingDeliveries}
                  </div>
                  <p className="text-xs text-muted-foreground">Não entregues</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Pagamentos Pendentes
                  </CardTitle>
                  <Clock className="h-4 w-4 text-yellow-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-600">
                    {sessionStats.pendingPayments}
                  </div>
                  <p className="text-xs text-muted-foreground">Aguardando</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Em Atraso
                  </CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">
                    {sessionStats.overduePay}
                  </div>
                  <p className="text-xs text-muted-foreground">Vencidos</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Recebido
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    {formatCurrency(sessionStats.totalReceived)}
                  </div>
                  <p className="text-xs text-muted-foreground">Confirmado</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    A Receber
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    {formatCurrency(sessionStats.totalPending)}
                  </div>
                  <p className="text-xs text-muted-foreground">Pendente</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Ticket Médio
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-600">
                    {formatCurrency(sessionStats.avgPaymentValue)}
                  </div>
                  <p className="text-xs text-muted-foreground">Por sessão</p>
                </CardContent>
              </Card>
            </div>

            {/* Filtros */}
            <div className="flex flex-wrap items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  type="search"
                  placeholder="Buscar por cliente, serviço ou telefone..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              <Select
                value={serviceFilter}
                onValueChange={(value) =>
                  setServiceFilter(value === "all" ? "all" : value)
                }
              >
                <SelectTrigger className="w-[170px]">
                  <SelectValue placeholder="Tipo Serviço" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value={ServiceType.ACOMPANHAMENTO}>
                    Acompanhamento
                  </SelectItem>
                  <SelectItem value={ServiceType.ANIVERSARIO}>
                    Aniversário
                  </SelectItem>
                  <SelectItem value={ServiceType.BOOK}>Book</SelectItem>
                  <SelectItem value={ServiceType.CASAL}>Casal</SelectItem>
                  <SelectItem value={ServiceType.CASAMENTO}>
                    Casamento
                  </SelectItem>
                  <SelectItem value={ServiceType.DIA_DAS_MAES}>
                    Dia das Mães
                  </SelectItem>
                  <SelectItem value={ServiceType.ENSAIO_FAMILIA}>
                    Ensaio Família
                  </SelectItem>
                  <SelectItem value={ServiceType.ENSAIO_FEMININO}>
                    Ensaio Feminino
                  </SelectItem>
                  <SelectItem value={ServiceType.ENSAIO_GESTANTE}>
                    Ensaio Gestante
                  </SelectItem>
                  <SelectItem value={ServiceType.ENSAIO_INFANTIL}>
                    Ensaio Infantil
                  </SelectItem>
                  <SelectItem value={ServiceType.EVENTO}>Evento</SelectItem>
                  <SelectItem value={ServiceType.FORMATURA}>
                    Formatura
                  </SelectItem>
                  <SelectItem value={ServiceType.INSTITUCIONAL}>
                    Institucional
                  </SelectItem>
                  <SelectItem value={ServiceType.MEMORIAS_POLAROID}>
                    Memórias Polaroid
                  </SelectItem>
                  <SelectItem value={ServiceType.NEWBORN}>Newborn</SelectItem>
                  <SelectItem value={ServiceType.PARTO}>Parto</SelectItem>
                  <SelectItem value={ServiceType.SMASH_THE_CAKE}>
                    Smash the Cake
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={photoStatusFilter}
                onValueChange={(value) =>
                  setPhotoStatusFilter(value === "all" ? "all" : value)
                }
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Fotos" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas</SelectItem>
                  <SelectItem value={PhotoDeliveryStatus.NOT_DELIVERED}>
                    Pendentes
                  </SelectItem>
                  <SelectItem value={PhotoDeliveryStatus.PARTIAL_DELIVERED}>
                    Parciais
                  </SelectItem>
                  <SelectItem value={PhotoDeliveryStatus.DELIVERED}>
                    Entregues
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={paymentStatusFilter}
                onValueChange={(value) =>
                  setPaymentStatusFilter(value === "all" ? "all" : value)
                }
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="no_payment">Sem Pagto</SelectItem>
                  <SelectItem value={PaymentStatus.PENDING}>
                    Pendente
                  </SelectItem>
                  <SelectItem value={PaymentStatus.COMPLETED}>Pago</SelectItem>
                  <SelectItem value={PaymentStatus.CANCELLED}>
                    Cancelado
                  </SelectItem>
                </SelectContent>
              </Select>
              <Select
                value={paymentMethodFilter}
                onValueChange={(value) =>
                  setPaymentMethodFilter(value === "all" ? "all" : value)
                }
              >
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value={PaymentMethod.PIX}>PIX</SelectItem>
                  <SelectItem value={PaymentMethod.CREDIT_CARD}>
                    Cartão
                  </SelectItem>
                  <SelectItem value={PaymentMethod.CASH}>Dinheiro</SelectItem>
                  <SelectItem value={PaymentMethod.BANK_TRANSFER}>
                    Transfer.
                  </SelectItem>
                  <SelectItem value={PaymentMethod.BOLETO}>Boleto</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tabela de Sessões com Dados de Pagamento ou Empty State */}
            {!loading && filteredSessions.length === 0 ? (
              <EmptyState
                icon={Camera}
                title="Nenhuma sessão encontrada"
                description="Comece criando sua primeira sessão para gerenciar serviços e pagamentos."
                actionLabel="Criar Sessão"
                onAction={() => (window.location.href = "/servicos/adicionar")}
              />
            ) : (
              <div className="rounded-md border border-border bg-card overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-b border-border hover:bg-muted/50">
                      <TableHead className="text-foreground font-semibold">
                        Cliente
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Serviço
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Fotos
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Pagamento
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Valor
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Método
                      </TableHead>
                      <TableHead className="text-foreground font-semibold">
                        Data Pagto
                      </TableHead>
                      <TableHead className="text-right text-foreground font-semibold">
                        Ações
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {loading ? (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          className="text-center py-8 text-muted-foreground"
                        >
                          Carregando...
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredSessions.map((session) => {
                        return (
                          <TableRow
                            key={session.id}
                            className="cursor-pointer hover:bg-muted/50 border-b border-border"
                          >
                            <TableCell>
                              <div>
                                <div className="font-medium text-foreground">
                                  {session.client?.name
                                    ? `${session.client.name.firstName} ${session.client.name.lastName}`
                                    : "Cliente não encontrado"}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {session.client?.phone || "-"}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div>
                                <div className="font-medium text-foreground">
                                  {getServiceTypeLabel(session.serviceType)}
                                </div>
                                {session.createdAt && (
                                  <div className="text-sm text-muted-foreground">
                                    {formatDate(session.createdAt)}
                                  </div>
                                )}
                              </div>
                            </TableCell>

                            <TableCell>
                              <div>
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPhotoDeliveryStatusColor(
                                    session.photoDeliveryStatus
                                  )}`}
                                >
                                  {getPhotoDeliveryStatusLabel(
                                    session.photoDeliveryStatus
                                  )}
                                </span>
                                {session.totalPhotos && (
                                  <div className="text-xs text-muted-foreground mt-1">
                                    {session.deliveredPhotos || 0}/
                                    {session.totalPhotos} fotos
                                  </div>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getPaymentStatusIcon(session.payment)}
                                <div>
                                  {session.payment ? (
                                    <Badge
                                      className={getPaymentStatusColor(
                                        session.payment.status
                                      )}
                                    >
                                      {getPaymentStatusText(session.payment)}
                                    </Badge>
                                  ) : (
                                    <span className="text-sm text-muted-foreground">
                                      Sem pagamento
                                    </span>
                                  )}
                                  {session.payment?.dueDate && (
                                    <div className="text-xs text-muted-foreground mt-1">
                                      Venc:{" "}
                                      {formatDate(session.payment.dueDate)}
                                    </div>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-foreground font-medium">
                              {session.payment?.amount
                                ? formatCurrency(session.payment.amount)
                                : "-"}
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {session.payment?.method ? (
                                  <div className="flex flex-col">
                                    <span className="capitalize">
                                      {translatePaymentMethod(
                                        session.payment.method
                                      )}
                                    </span>
                                    {session.paymentSummary?.isInstallment && (
                                      <span className="text-xs text-blue-600 font-medium">
                                        {session.paymentSummary.paid}/
                                        {session.paymentSummary.total}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  "-"
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                {session.payment?.createdAt
                                  ? formatDate(session.payment.createdAt)
                                  : session.payment?.dueDate
                                  ? formatDate(session.payment.dueDate)
                                  : "-"}
                              </div>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex gap-1 justify-end">
                                <Link href={`/servicos/${session.id}`}>
                                  <Button size="sm" variant="outline">
                                    <Eye className="h-3 w-3 mr-1" />
                                    Ver
                                  </Button>
                                </Link>
                                {session.status !== "REFUNDED" && (
                                  <Link href={`/servicos/${session.id}/editar`}>
                                    <Button size="sm" variant="outline">
                                      <Edit className="h-3 w-3 mr-1" />
                                      Editar
                                    </Button>
                                  </Link>
                                )}
                                {(session.photoDeliveryStatus ===
                                  PhotoDeliveryStatus.NOT_DELIVERED ||
                                  session.photoDeliveryStatus ===
                                    PhotoDeliveryStatus.PARTIAL_DELIVERED) && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-blue-600 border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950"
                                    onClick={() =>
                                      handleMarkPhotoAsDelivered(session.id)
                                    }
                                  >
                                    <Package className="h-3 w-3 mr-1" />
                                    Entregar
                                  </Button>
                                )}
                                {session.payment &&
                                  session.payment.status ===
                                    PaymentStatus.PENDING && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                      onClick={() =>
                                        handleMarkPaymentAsCompleted(session.id)
                                      }
                                    >
                                      <CheckCircle className="h-3 w-3 mr-1" />
                                      Marcar como Pago
                                    </Button>
                                  )}
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </div>
      </SystemHeader>

      {/* Modal de Pagamentos Cartão */}
      <Dialog
        open={creditCardPaymentsModalOpen}
        onOpenChange={setCreditCardPaymentsModalOpen}
      >
        <DialogContent className="max-w-6xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Pagamentos Cartão de Crédito
              <Badge variant="outline" className="ml-2">
                {creditCardPayments.length} parcelas
              </Badge>
            </DialogTitle>
            <p className="text-sm text-muted-foreground">
              Gerenciamento de parcelas e processamento automático mensal
            </p>
          </DialogHeader>

          <div className="mt-4">
            {creditCardPayments.length === 0 ? (
              <div className="text-center py-12">
                <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Nenhum pagamento de cartão encontrado
                </h3>
                <p className="text-gray-500">
                  Pagamentos parcelados aparecerão aqui quando criados
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Botão para processar pagamentos pendentes */}
                <div className="flex justify-between items-center">
                  <div className="text-sm text-muted-foreground">
                    Parcelas organizadas por data de vencimento
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={async () => {
                      try {
                        const response = await fetch(
                          "http://localhost:3244/payments/credit-card/process-pending",
                          {
                            method: "PATCH",
                            headers: {
                              "Content-Type": "application/json",
                            },
                          }
                        );

                        if (response.ok) {
                          const result = await response.json();
                          showNotification(
                            `${result.processedPayments} pagamentos processados com sucesso!`,
                            "success"
                          );
                          fetchCreditCardPayments(); // Recarregar dados
                        } else {
                          throw new Error("Erro na resposta da API");
                        }
                      } catch (error) {
                        console.error("Erro ao processar pagamentos:", error);
                        showNotification(
                          "Erro ao processar pagamentos",
                          "error"
                        );
                      }
                    }}
                  >
                    <Clock className="h-4 w-4 mr-2" />
                    Processar Pendentes
                  </Button>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Parcela</TableHead>
                      <TableHead>Valor</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Vencimento</TableHead>
                      <TableHead>Sessão</TableHead>
                      <TableHead>Tipo</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {creditCardPayments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">
                              {payment.client?.name ||
                                `${payment.client?.firstName} ${payment.client?.lastName}`}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {payment.client?.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant={
                                payment.installmentInfo?.isFirst
                                  ? "default"
                                  : "outline"
                              }
                              className="text-xs"
                            >
                              {payment.installmentInfo?.current}/
                              {payment.installmentInfo?.total}
                            </Badge>
                            {payment.installmentInfo?.isFirst && (
                              <span className="text-xs text-blue-600 font-medium">
                                1ª Parcela
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              payment.status === "COMPLETED"
                                ? "default"
                                : "secondary"
                            }
                            className={
                              payment.status === "COMPLETED"
                                ? "bg-green-100 text-green-800 border-green-200"
                                : payment.status === "PENDING"
                                ? "bg-yellow-100 text-yellow-800 border-yellow-200"
                                : "bg-gray-100 text-gray-800 border-gray-200"
                            }
                          >
                            {payment.status === "COMPLETED"
                              ? "Pago"
                              : payment.status === "PENDING"
                              ? "Pendente"
                              : translatePaymentStatus(payment.status)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {payment.dueDate
                              ? formatDate(payment.dueDate)
                              : "-"}
                            {payment.status === "PENDING" &&
                              payment.dueDate &&
                              new Date(payment.dueDate) < new Date() && (
                                <div className="text-xs text-red-600 font-medium">
                                  Em atraso
                                </div>
                              )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {payment.session?.serviceType
                              ? getServiceTypeLabel(payment.session.serviceType)
                              : "N/A"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <CreditCard className="h-3 w-3 text-blue-600" />
                            <span className="text-xs text-muted-foreground">
                              Cartão
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Resumo estatístico */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6 pt-4 border-t">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Total Parcelas
                          </p>
                          <p className="text-2xl font-bold">
                            {creditCardPayments.length}
                          </p>
                        </div>
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Pagas
                          </p>
                          <p className="text-2xl font-bold text-green-600">
                            {
                              creditCardPayments.filter(
                                (p) => p.status === "COMPLETED"
                              ).length
                            }
                          </p>
                        </div>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Pendentes
                          </p>
                          <p className="text-2xl font-bold text-yellow-600">
                            {
                              creditCardPayments.filter(
                                (p) => p.status === "PENDING"
                              ).length
                            }
                          </p>
                        </div>
                        <Clock className="h-4 w-4 text-yellow-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-muted-foreground">
                            Valor Total
                          </p>
                          <p className="text-2xl font-bold text-blue-600">
                            {formatCurrency(
                              creditCardPayments.reduce(
                                (sum, p) => sum + p.amount,
                                0
                              )
                            )}
                          </p>
                        </div>
                        <DollarSign className="h-4 w-4 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ServicosPage;
