import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollHeader } from '@/components/scroll-header';
import { PageFooter } from '@/components/PageFooter';
import { ApiService } from '@/services/api';
import { PaymentStatus, PaymentMethod } from '@/types/payment';
import { formatCurrency, formatDate } from '@/utils/helpers';
import { 
  DollarSign, 
  TrendingUp, 
  AlertCircle, 
  CreditCard, 
  Search, 
  Plus,
  CheckCircle,
  XCircle,
  Eye,
  Edit
} from 'lucide-react';
import Link from 'next/link';

interface PaymentWithDetails {
  id: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  method: PaymentMethod;
  dueDate?: string;
  clientId: string;
  sessionId?: string;
  createdAt?: string;
  updatedAt?: string;
  client?: {
    id: string;
    name: {
      firstName: string;
      lastName: string;
    };
    email: string;
  };
  session?: {
    id: string;
    serviceType: string;
    date: string;
  };
}

const PagamentosPage: React.FC = () => {
  const [payments, setPayments] = useState<PaymentWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters for payments
  const [paymentSearchTerm, setPaymentSearchTerm] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  // Indicadores financeiros
  const [financialStats, setFinancialStats] = useState({
    totalReceived: 0,
    totalPending: 0,
    totalOverdue: 0,
    pendingPayments: 0
  });

  useEffect(() => {
    fetchPayments();
  }, [paymentStatusFilter, methodFilter]);

  useEffect(() => {
    calculateFinancialStats();
  }, [payments]);

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getAllPayments(1, 100, paymentStatusFilter !== 'all' ? paymentStatusFilter : undefined);
      
      // Handle both response structures (API response and mock data)
      let paymentsData;
      if (response.payments) {
        // Real API response structure
        paymentsData = response.payments;
      } else if (response.data) {
        // Mock data structure
        paymentsData = response.data;
      } else if (Array.isArray(response)) {
        // Direct array response
        paymentsData = response;
      } else {
        paymentsData = [];
      }
      
      setPayments(Array.isArray(paymentsData) ? paymentsData : []);
    } catch (error) {
      console.error('Erro ao carregar pagamentos:', error);
      setPayments([]);
    } finally {
      setLoading(false);
    }
  };

  const calculateFinancialStats = () => {
    if (!Array.isArray(payments)) {
      setFinancialStats({
        totalReceived: 0,
        totalPending: 0,
        totalOverdue: 0,
        pendingPayments: 0
      });
      return;
    }

    const stats = payments.reduce((acc, payment) => {
      switch (payment.status) {
        case PaymentStatus.COMPLETED:
          acc.totalReceived += payment.amount;
          break;
        case PaymentStatus.PENDING:
          acc.totalPending += payment.amount;
          acc.pendingPayments += 1;
          if (payment.dueDate && new Date(payment.dueDate) < new Date()) {
            acc.totalOverdue += payment.amount;
          }
          break;
      }
      return acc;
    }, {
      totalReceived: 0,
      totalPending: 0,
      totalOverdue: 0,
      pendingPayments: 0
    });

    setFinancialStats(stats);
  };

  // Payment handlers
  const handleMarkAsPaid = async (paymentId: string) => {
    try {
      await ApiService.updatePaymentStatus(paymentId, PaymentStatus.COMPLETED);
      setPayments(prev => 
        prev.map(payment => 
          payment.id === paymentId 
            ? { ...payment, status: PaymentStatus.COMPLETED }
            : payment
        )
      );
    } catch (error) {
      console.error('Erro ao marcar pagamento como pago:', error);
    }
  };

  const handleCancelPayment = async (paymentId: string) => {
    try {
      await ApiService.updatePaymentStatus(paymentId, PaymentStatus.CANCELLED);
      setPayments(prev => 
        prev.map(payment => 
          payment.id === paymentId 
            ? { ...payment, status: PaymentStatus.CANCELLED }
            : payment
        )
      );
    } catch (error) {
      console.error('Erro ao cancelar pagamento:', error);
    }
  };

  const filteredPayments = Array.isArray(payments) ? payments.filter(payment => {
    const clientName = payment.client?.name ? `${payment.client.name.firstName} ${payment.client.name.lastName}`.toLowerCase() : '';
    const searchMatch = clientName.includes(paymentSearchTerm.toLowerCase());
    
    const statusMatch = paymentStatusFilter === 'all' || payment.status === paymentStatusFilter;
    const methodMatch = methodFilter === 'all' || payment.method === methodFilter;
    
    return searchMatch && statusMatch && methodMatch;
  }) : [];

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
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
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollHeader />
      <main className="flex-1">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-foreground">Pagamentos</h1>
            <div className="flex items-center gap-2">
              <Link href="/clientes/registrar-pagamento">
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Pagamento
                </Button>
              </Link>
            </div>
          </div>

          {/* Indicadores de Pagamentos */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Recebido</CardTitle>
                <DollarSign className="h-4 w-4 text-green-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(financialStats.totalReceived)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Pagamentos confirmados
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Pendente</CardTitle>
                <TrendingUp className="h-4 w-4 text-yellow-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(financialStats.totalPending)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Pagamentos pendentes
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Em Atraso</CardTitle>
                <AlertCircle className="h-4 w-4 text-red-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">
                  {formatCurrency(financialStats.totalOverdue)}
                </div>
                <p className="text-xs text-muted-foreground">
                  Valores vencidos
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pagamentos Pendentes</CardTitle>
                <CreditCard className="h-4 w-4 text-blue-600" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-foreground">
                  {financialStats.pendingPayments}
                </div>
                <p className="text-xs text-muted-foreground">
                  Quantidade de pagamentos
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {/* Filtros de Pagamentos */}
            <div className="flex items-center gap-4">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input 
                  type="search" 
                  placeholder="Buscar por cliente..." 
                  className="pl-8" 
                  value={paymentSearchTerm}
                  onChange={(e) => setPaymentSearchTerm(e.target.value)}
                />
              </div>
              <Select value={paymentStatusFilter} onValueChange={setPaymentStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Status do pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="PENDING">Pendente</SelectItem>
                  <SelectItem value="COMPLETED">Concluído</SelectItem>
                  <SelectItem value="CANCELLED">Cancelado</SelectItem>
                </SelectContent>
              </Select>
              <Select value={methodFilter} onValueChange={setMethodFilter}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Método de pagamento" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os métodos</SelectItem>
                  <SelectItem value="PIX">PIX</SelectItem>
                  <SelectItem value="CREDIT_CARD">Cartão de Crédito</SelectItem>
                  <SelectItem value="DEBIT_CARD">Cartão de Débito</SelectItem>
                  <SelectItem value="BANK_TRANSFER">Transferência</SelectItem>
                  <SelectItem value="CASH">Dinheiro</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Tabela de Pagamentos */}
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-foreground">Cliente</TableHead>
                    <TableHead className="text-foreground">Serviço</TableHead>
                    <TableHead className="text-foreground">Valor</TableHead>
                    <TableHead className="text-foreground">Método</TableHead>
                    <TableHead className="text-foreground">Status</TableHead>
                    <TableHead className="text-foreground">Data</TableHead>
                    <TableHead className="text-right text-foreground">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPayments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                        <div className="flex flex-col items-center gap-2">
                          <CreditCard className="h-8 w-8 text-muted-foreground" />
                          <p>Nenhum pagamento encontrado</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredPayments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="text-foreground">
                          <div>
                            <div className="font-medium">
                              {payment.client?.name ? `${payment.client.name.firstName} ${payment.client.name.lastName}` : 'Cliente não encontrado'}
                            </div>
                            <div className="text-sm text-muted-foreground">
                              {payment.client?.email || '-'}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {payment.session ? (
                            <div>
                              <div className="font-medium">{payment.session.serviceType}</div>
                              <div className="text-sm text-muted-foreground">
                                {formatDate(payment.session.date)}
                              </div>
                            </div>
                          ) : (
                            <span className="text-muted-foreground">Serviço avulso</span>
                          )}
                        </TableCell>
                        <TableCell className="text-foreground font-medium">
                          {formatCurrency(payment.amount)}
                        </TableCell>
                        <TableCell className="text-foreground">
                          <span className="capitalize">{payment.method.toLowerCase().replace('_', ' ')}</span>
                        </TableCell>
                        <TableCell>
                          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            payment.status === PaymentStatus.COMPLETED 
                              ? 'bg-green-500/15 text-green-800 dark:bg-green-500/40 dark:text-green-100'
                              : payment.status === PaymentStatus.PENDING
                              ? 'bg-yellow-500/15 text-yellow-800 dark:bg-yellow-500/40 dark:text-yellow-100'
                              : 'bg-red-500/15 text-red-800 dark:bg-red-500/40 dark:text-red-100'
                          }`}>
                            {payment.status === PaymentStatus.COMPLETED ? 'Concluído' : 
                             payment.status === PaymentStatus.PENDING ? 'Pendente' : 'Cancelado'}
                          </span>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {payment.createdAt ? formatDate(payment.createdAt) : '-'}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-1 justify-end">
                            <Link href={`/pagamentos/${payment.id}`}>
                              <Button size="sm" variant="outline">
                                <Eye className="h-3 w-3 mr-1" />
                                Ver
                              </Button>
                            </Link>
                            {payment.status === PaymentStatus.PENDING && (
                              <>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                  onClick={() => handleMarkAsPaid(payment.id)}
                                >
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Marcar Pago
                                </Button>
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                  onClick={() => handleCancelPayment(payment.id)}
                                >
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Cancelar
                                </Button>
                              </>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </main>
      <PageFooter />
    </div>
  );
};

export default PagamentosPage;
