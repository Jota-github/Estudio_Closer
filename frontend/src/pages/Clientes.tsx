import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { Button } from "../components/ui/button"
import { ScrollHeader } from "../components/scroll-header"
import { Input } from "../components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select"
import { UserCircle, Search, Plus, Edit, Trash2, CheckCircle, AlertTriangle } from "lucide-react"
import Link from 'next/link'
import { ApiService } from "../services/api"
import { PaymentStatus, PhotoDeliveryStatus } from "../types"
import { getPaymentStatusColor, getPhotoDeliveryStatusColor, getPaymentStatusLabel, getPhotoDeliveryStatusLabel } from "../utils/helpers"
import { PageFooter } from "../components/PageFooter"
import { SystemHeader } from "../components/SystemHeader"

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  createdAt: string;
  sessions?: Array<{
    id: string;
    date: string;
    status: string;
    serviceType: string;
    photoDeliveryStatus: string;
    payment?: {
      amount: number;
      status: string;
      method: string;
      dueDate?: string;
    };
  }>;
  payments?: Array<{
    id: string;
    amount: number;
    status: string;
    method: string;
    dueDate?: string;
  }>;
}

const ClientesPage: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await ApiService.getAllClients(1, 50); // Buscar mais clientes
        setClients(response.clients || []);
      } catch (error) {
        console.error('Erro ao carregar clientes:', error);
        setClients([]);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getClientPaymentStatus = (client: Client) => {
    const lastSession = client.sessions?.[0];
    const lastPayment = client.payments?.[0] || lastSession?.payment;
    
    if (!lastPayment) {
      return 'no_payment'; // Cliente sem pagamento
    }

    if (lastPayment.status === PaymentStatus.COMPLETED) {
      return 'paid'; // Cliente em dia
    }

    if (lastPayment.status === PaymentStatus.PENDING) {
      // Verificar se está em atraso
      if (lastPayment.dueDate && new Date(lastPayment.dueDate) < new Date()) {
        return 'overdue'; // Cliente em atraso
      }
      return 'pending'; // Cliente com pagamento pendente
    }

    return 'other'; // Outros status (cancelado, etc.)
  };

  const getPaymentStatusIcon = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'paid':
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
      case 'overdue':
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-gray-500" />;
      }
  };

  const handleDeleteClient = async (clientId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.')) {
      try {
        await ApiService.deleteClient(clientId);
        setClients(clients.filter(client => client.id !== clientId));
      } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        alert('Erro ao excluir cliente. Tente novamente.');
      }
    }
  };

  // Filtrar clientes baseado nos filtros
  const filteredClients = clients.filter(client => {
    const matchesSearch = `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         client.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesService = serviceFilter === 'all' || 
                          client.sessions?.some(session => session.serviceType === serviceFilter);
    
    const paymentStatus = getClientPaymentStatus(client);
    const matchesStatus = statusFilter === 'all' || paymentStatus === statusFilter;
    
    return matchesSearch && matchesService && matchesStatus;
  });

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
    <>
      <Head>
        <title>Gerenciar Clientes - Closer</title>
        <meta name="description" content="Gerencie clientes, serviços e pagamentos do Estudio Closer" />
      </Head>
      <SystemHeader title="Clientes" subtitle="Lista e gerenciamento de clientes cadastrados" showLogo={false}>
        <div className="painel-conteudo-moderno dark:painel-conteudo-moderno">
          <div className="container-painel">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Link href="/clientes/adicionar-servico">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Serviço
                  </Button>
                </Link>
                <Link href="/clientes/cadastrar">
                  <Button variant="outline" className="bg-background text-foreground border-border hover:bg-accent hover:text-accent-foreground dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600 dark:hover:bg-gray-600">
                    <Plus className="h-4 w-4 mr-2" />
                    Novo Cliente
                  </Button>
                </Link>
              </div>
            </div>

            <div className="flex items-center gap-4 mb-6">
              <div className="relative flex-1 max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground dark:text-gray-400" />
                <Input 
                  type="search" 
                  placeholder="Buscar clientes..." 
                  className="pl-8 bg-background text-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Select value={serviceFilter} onValueChange={(value) => setServiceFilter(value)}>
                <SelectTrigger className="w-[180px] bg-background text-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600">
                  <SelectValue placeholder="Todos os serviços" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600">
                  <SelectItem value="all">Todos os serviços</SelectItem>
                  <SelectItem value="ACOMPANHAMENTO">Acompanhamento</SelectItem>
                  <SelectItem value="ANIVERSARIO">Aniversário</SelectItem>
                  <SelectItem value="BOOK">Book</SelectItem>
                  <SelectItem value="CASAL">Casal</SelectItem>
                  <SelectItem value="CASAMENTO">Casamento</SelectItem>
                  <SelectItem value="DIA_DAS_MAES">Dia das Mães</SelectItem>
                  <SelectItem value="ENSAIO_FAMILIA">Ensaio Família</SelectItem>
                  <SelectItem value="ENSAIO_FEMININO">Ensaio Feminino</SelectItem>
                  <SelectItem value="ENSAIO_GESTANTE">Ensaio Gestante</SelectItem>
                  <SelectItem value="ENSAIO_INFANTIL">Ensaio Infantil</SelectItem>
                  <SelectItem value="EVENTO">Evento</SelectItem>
                  <SelectItem value="FORMATURA">Formatura</SelectItem>
                  <SelectItem value="INSTITUCIONAL">Institucional</SelectItem>
                  <SelectItem value="MEMORIAS_POLAROID">Memórias Polaroid</SelectItem>
                  <SelectItem value="NEWBORN">Newborn</SelectItem>
                  <SelectItem value="PARTO">Parto</SelectItem>
                  <SelectItem value="SMASH_THE_CAKE">Smash the Cake</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value)}>
                <SelectTrigger className="w-[180px] bg-background text-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600">
                  <SelectValue placeholder="Todos os status" />
                </SelectTrigger>
                <SelectContent className="bg-popover text-popover-foreground border-border dark:bg-gray-800 dark:text-gray-100 dark:border-gray-600">
                  <SelectItem value="all">Todos os status</SelectItem>
                  <SelectItem value="PENDING">A receber</SelectItem>
                  <SelectItem value="COMPLETED">Recebido</SelectItem>
                  <SelectItem value="OVERDUE">Em atraso</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="rounded-md border border-border bg-card dark:bg-gray-800 dark:border-gray-600">
              <Table>
                <TableHeader className="bg-muted/50 dark:bg-gray-700">
                  <TableRow className="border-b border-border hover:bg-muted/70 dark:border-gray-600 dark:hover:bg-gray-600">
                    <TableHead className="text-card-foreground font-semibold dark:text-gray-100">Cliente</TableHead>
                    <TableHead className="text-card-foreground font-semibold dark:text-gray-100">Último Serviço</TableHead>
                    <TableHead className="text-card-foreground font-semibold dark:text-gray-100">Valor</TableHead>
                    <TableHead className="text-card-foreground font-semibold dark:text-gray-100">Status Pagamento</TableHead>
                    <TableHead className="text-card-foreground font-semibold dark:text-gray-100">Fotos</TableHead>
                    <TableHead className="text-right text-card-foreground font-semibold dark:text-gray-100">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredClients.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground dark:text-gray-400">
                        {loading ? 'Carregando...' : 'Nenhum cliente encontrado'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredClients.map((client) => {
                      const paymentStatus = getClientPaymentStatus(client);
                      const lastSession = client.sessions?.[0];
                      const lastPayment = client.payments?.[0] || lastSession?.payment;
                      const isHighlighted = paymentStatus === 'overdue' || paymentStatus === 'pending';
                      
                      return (
                        <TableRow 
                          key={client.id} 
                          className={`cursor-pointer hover:bg-muted/50 border-b border-border dark:border-gray-600 dark:hover:bg-gray-700 ${
                            isHighlighted ? 'bg-red-50 dark:bg-red-950/20' : ''
                          }`}
                        >
                          <TableCell>
                            <div className="flex items-center gap-3">
                              <UserCircle className="h-8 w-8 text-muted-foreground dark:text-gray-400 flex-shrink-0" />
                              <div className="flex items-center gap-2">
                                {getPaymentStatusIcon(paymentStatus)}
                                <div>
                                  <div className="font-medium text-foreground dark:text-gray-100">
                                    {client.firstName} {client.lastName}
                                  </div>
                                  <div className="text-sm text-muted-foreground dark:text-gray-400">
                                    {client.email}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {lastSession ? (
                                <>
                                  <div className="font-medium text-foreground dark:text-gray-100">
                                    {formatDate(lastSession.date)}
                                  </div>
                                  <div className="text-muted-foreground dark:text-gray-400">
                                    {lastSession.serviceType}
                                  </div>
                                </>
                              ) : (
                                <span className="text-muted-foreground dark:text-gray-400">Nenhum serviço</span>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            {lastPayment ? (
                              <div className="text-sm">
                                <div className="font-medium text-foreground dark:text-gray-100">
                                  R$ {lastPayment.amount.toFixed(2)}
                                </div>
                                <div className="text-muted-foreground dark:text-gray-400">
                                  {lastPayment.method}
                                </div>
                              </div>
                            ) : (
                              <span className="text-muted-foreground dark:text-gray-400">Sem pagamento</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {lastPayment ? (
                              <div className="flex items-center gap-2">
                                {getPaymentStatusIcon(paymentStatus)}
                                <span className="text-sm dark:text-gray-100">
                                  {getPaymentStatusLabel(lastPayment.status as PaymentStatus)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted-foreground dark:text-gray-400">Sem pagamento</span>
                            )}
                          </TableCell>
                          <TableCell>
                            {lastSession ? (
                              <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  lastSession.photoDeliveryStatus === 'DELIVERED' 
                                    ? 'bg-green-500' 
                                    : lastSession.photoDeliveryStatus === 'PENDING'
                                    ? 'bg-yellow-500'
                                    : 'bg-red-500'
                                }`} />
                                <span className="text-sm dark:text-gray-100">
                                  {getPhotoDeliveryStatusLabel(lastSession.photoDeliveryStatus as PhotoDeliveryStatus)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-muted-foreground dark:text-gray-400">N/A</span>
                            )}
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Link href={`/clientes/${client.id}`}>
                                <Button variant="ghost" size="sm" className="dark:text-gray-100 dark:hover:bg-gray-600">
                                  <Edit className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => handleDeleteClient(client.id)}
                                className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </div>
      </SystemHeader>
    </>
  );
};

export default ClientesPage; 