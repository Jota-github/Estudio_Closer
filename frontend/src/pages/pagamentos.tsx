import React, { useState, useEffect } from "react";
import Head from "next/head";
import { ScrollHeader } from "../components/scroll-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
import {
  Search,
  CreditCard,
  DollarSign,
  TrendingUp,
  Filter,
} from "lucide-react";
import { ApiService } from "../services/api";
import { formatCurrency } from "../utils/utils";
import {
  translatePaymentStatus,
  translatePaymentMethod,
  getPaymentStatusColor,
  PaymentStatusTranslation,
  PaymentMethodTranslation,
} from "../utils/translations";

interface Payment {
  id: string;
  amount: number;
  method: string;
  status: string;
  createdAt: string;
  description?: string;
  session?: {
    id: string;
    clientName: string;
    serviceType: string;
  };
  client?: {
    id: string;
    name: string;
  };
}

interface PaymentStats {
  totalAmount: number;
  totalCount: number;
  byMethod: Record<string, { count: number; total: number }>;
  byStatus: Record<string, { count: number; total: number }>;
}

// Componente de cabeçalho personalizado para a página
const PageHeader: React.FC<{ title: string; subtitle?: string }> = ({
  title,
  subtitle,
}) => (
  <div className="bg-white border-b border-gray-200 px-6 py-8">
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
      {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
    </div>
  </div>
);

const PagamentosPage: React.FC = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [filteredPayments, setFilteredPayments] = useState<Payment[]>([]);
  const [stats, setStats] = useState<PaymentStats>({
    totalAmount: 0,
    totalCount: 0,
    byMethod: {},
    byStatus: {},
  });
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");

  useEffect(() => {
    loadPayments();
  }, []);

  useEffect(() => {
    filterPayments();
  }, [payments, searchTerm, statusFilter, methodFilter, dateFilter]);

  const loadPayments = async () => {
    try {
      setLoading(true);

      // Carregar todos os tipos de pagamento
      const [regularPayments, creditCardPayments] = await Promise.all([
        ApiService.getAllPayments(),
        ApiService.getCreditCardPayments(),
      ]);

      // Combinar os pagamentos
      const allPayments = [
        ...regularPayments.map((p: any) => ({
          ...p,
          source: "regular",
        })),
        ...creditCardPayments.map((p: any) => ({
          ...p,
          source: "credit_card",
          method: "CREDIT_CARD",
          status: "COMPLETED", // Pagamentos de cartão são automaticamente pagos
        })),
      ];

      setPayments(allPayments);
      calculateStats(allPayments);
    } catch (error) {
      console.error("Erro ao carregar pagamentos:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (paymentsData: Payment[]) => {
    const stats: PaymentStats = {
      totalAmount: 0,
      totalCount: paymentsData.length,
      byMethod: {},
      byStatus: {},
    };

    paymentsData.forEach((payment) => {
      stats.totalAmount += payment.amount;

      // Estatísticas por método
      if (!stats.byMethod[payment.method]) {
        stats.byMethod[payment.method] = { count: 0, total: 0 };
      }
      stats.byMethod[payment.method].count++;
      stats.byMethod[payment.method].total += payment.amount;

      // Estatísticas por status
      if (!stats.byStatus[payment.status]) {
        stats.byStatus[payment.status] = { count: 0, total: 0 };
      }
      stats.byStatus[payment.status].count++;
      stats.byStatus[payment.status].total += payment.amount;
    });

    setStats(stats);
  };

  const filterPayments = () => {
    let filtered = payments;

    // Filtro por termo de busca
    if (searchTerm) {
      filtered = filtered.filter(
        (payment) =>
          payment.description
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          payment.session?.clientName
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          payment.client?.name
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          payment.session?.serviceType
            ?.toLowerCase()
            .includes(searchTerm.toLowerCase())
      );
    }

    // Filtro por status
    if (statusFilter !== "all") {
      filtered = filtered.filter((payment) => payment.status === statusFilter);
    }

    // Filtro por método
    if (methodFilter !== "all") {
      filtered = filtered.filter((payment) => payment.method === methodFilter);
    }

    // Filtro por data
    if (dateFilter !== "all") {
      const now = new Date();
      let startDate: Date;

      switch (dateFilter) {
        case "today":
          startDate = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate()
          );
          break;
        case "week":
          startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          break;
        case "month":
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
          break;
        default:
          startDate = new Date(0);
      }

      filtered = filtered.filter(
        (payment) => new Date(payment.createdAt) >= startDate
      );
    }

    setFilteredPayments(filtered);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <ScrollHeader />
        <PageHeader title="Pagamentos" />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Carregando pagamentos...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Head>
        <title>Pagamentos - Closer</title>
      </Head>

      <ScrollHeader />
      <PageHeader
        title="Pagamentos"
        subtitle="Gerencie todos os seus pagamentos em um só lugar"
      />

      <div className="container mx-auto px-4 py-8 space-y-6">
        {/* Cards de Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Total Recebido
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(stats.totalAmount)}
              </div>
              <p className="text-xs text-muted-foreground">
                {stats.totalCount} pagamentos
              </p>
            </CardContent>
          </Card>

          {Object.entries(stats.byMethod).map(([method, data]) => (
            <Card key={method}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {translatePaymentMethod(method)}
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {formatCurrency(data.total)}
                </div>
                <p className="text-xs text-muted-foreground">
                  {data.count} pagamentos
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Filtros */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="Buscar por cliente, serviço ou descrição..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  {Object.keys(PaymentStatusTranslation).map((status) => (
                    <SelectItem key={status} value={status}>
                      {translatePaymentStatus(status)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Método" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Métodos</SelectItem>
                  {Object.keys(PaymentMethodTranslation).map((method) => (
                    <SelectItem key={method} value={method}>
                      {translatePaymentMethod(method)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="today">Hoje</SelectItem>
                  <SelectItem value="week">Esta Semana</SelectItem>
                  <SelectItem value="month">Este Mês</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Tabela de Pagamentos */}
        <Card>
          <CardHeader>
            <CardTitle>Lista de Pagamentos</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Data</TableHead>
                  <TableHead>Cliente</TableHead>
                  <TableHead>Serviço/Descrição</TableHead>
                  <TableHead>Método</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Nenhum pagamento encontrado
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell>{formatDate(payment.createdAt)}</TableCell>
                      <TableCell>
                        {payment.session?.clientName ||
                          payment.client?.name ||
                          "N/A"}
                      </TableCell>
                      <TableCell>
                        {payment.session?.serviceType ||
                          payment.description ||
                          "N/A"}
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {translatePaymentMethod(payment.method)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge
                          className={getPaymentStatusColor(payment.status)}
                        >
                          {translatePaymentStatus(payment.status)}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold">
                        {formatCurrency(payment.amount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PagamentosPage;
