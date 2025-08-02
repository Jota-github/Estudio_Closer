import React, { useState, useEffect } from 'react';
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
      case 'no_payment':
        return <AlertTriangle className="h-5 w-5 text-gray-400" />;
      default:
        return null;
    }
  };

  const filteredClients = clients.filter((client: Client) => {
    // Filtro por busca (nome e email)
    const nameMatch = `${client.firstName} ${client.lastName}`.toLowerCase().includes(searchTerm.toLowerCase());
    const emailMatch = client.email.toLowerCase().includes(searchTerm.toLowerCase());
    const searchMatch = nameMatch || emailMatch;
    
    // Filtro por serviço
    const lastSession = client.sessions?.[0];
    const serviceMatch = !serviceFilter || serviceFilter === 'all' || lastSession?.serviceType === serviceFilter;
    
    // Filtro por status de pagamento
    const paymentStatus = getClientPaymentStatus(client);
    let statusMatch = true;
    
    if (statusFilter !== 'all') {
      switch (statusFilter) {
        case 'PENDING':
          statusMatch = paymentStatus === 'pending';
          break;
        case 'COMPLETED':
          statusMatch = paymentStatus === 'paid';
          break;
        case 'OVERDUE':
          statusMatch = paymentStatus === 'overdue';
          break;
        default:
          statusMatch = true;
      }
    }
    
    return searchMatch && serviceMatch && statusMatch;
  });

  const handleDeleteClient = async (clientId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita.')) {
      try {
        await ApiService.deleteClient(clientId);
        setClients((prev: Client[]) => prev.filter((c: Client) => c.id !== clientId));
      } catch (error) {
        alert('Erro ao excluir cliente.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-50 w-full border-b bg-background">
          <div className="container flex h-16 items-center">
            <ScrollHeader />
          </div>
        </header>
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
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background">
        <div className="container flex h-16 items-center">
          <ScrollHeader />
        </div>
      </header>
      <main className="flex-1">
        <div className="container py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-foreground">Clientes</h1>
            <div className="flex items-center gap-2">
              <Link href="/clientes/adicionar-servico">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Serviço
                </Button>
              </Link>
              <Link href="/clientes/cadastrar">
                <Button variant="outline" className="bg-background text-foreground border-border hover:bg-accent hover:text-accent-foreground dark:bg-background dark:text-foreground dark:border-border dark:hover:bg-accent dark:hover:text-accent-foreground">
                  <Plus className="h-4 w-4 mr-2" />
                  Novo Cliente
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                type="search" 
                placeholder="Buscar clientes..." 
                className="pl-8 bg-background text-foreground border-border"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <Select value={serviceFilter} onValueChange={(value) => setServiceFilter(value)}>
              <SelectTrigger className="w-[180px] bg-background text-foreground border-border">
                <SelectValue placeholder="Todos os serviços" />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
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
              <SelectTrigger className="w-[180px] bg-background text-foreground border-border">
                <SelectValue placeholder="Todos os status" />
              </SelectTrigger>
              <SelectContent className="bg-popover text-popover-foreground border-border">
                <SelectItem value="all">Todos os status</SelectItem>
                <SelectItem value="PENDING">A receber</SelectItem>
                <SelectItem value="COMPLETED">Recebido</SelectItem>
                <SelectItem value="OVERDUE">Em atraso</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-md border border-border bg-card">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow className="border-b border-border hover:bg-muted/70">
                  <TableHead className="text-card-foreground font-semibold">Cliente</TableHead>
                  <TableHead className="text-card-foreground font-semibold">Último Serviço</TableHead>
                  <TableHead className="text-card-foreground font-semibold">Valor</TableHead>
                  <TableHead className="text-card-foreground font-semibold">Status Pagamento</TableHead>
                  <TableHead className="text-card-foreground font-semibold">Fotos</TableHead>
                  <TableHead className="text-right text-card-foreground font-semibold">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredClients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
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
                        className={`cursor-pointer hover:bg-muted/50 border-b border-border ${
                          isHighlighted ? 'bg-red-50 dark:bg-red-950/20' : ''
                        }`}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <UserCircle className="h-8 w-8 text-muted-foreground flex-shrink-0" />
                            <div className="flex items-center gap-2">
                              {getPaymentStatusIcon(paymentStatus)}
                              <div>
                                <div className="font-medium text-foreground">
                                  {client.firstName} {client.lastName}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {client.email}
                                </div>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-foreground">
                          {lastSession?.serviceType ? (
                            <span className="capitalize">{lastSession.serviceType}</span>
                          ) : (
                            <span className="text-muted-foreground italic">Nenhum serviço</span>
                          )}
                        </TableCell>
                        <TableCell className="text-foreground font-medium">
                          {lastPayment?.amount ? (
                            `R$ ${lastPayment.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                          ) : (
                            <span className="text-muted-foreground">-</span>
                          )}
                        </TableCell>
                        <TableCell>
                          {lastPayment?.status ? (
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPaymentStatusColor(lastPayment.status as PaymentStatus)}`}>
                              {getPaymentStatusLabel(lastPayment.status as PaymentStatus)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border">
                              Sem pagamento
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {lastSession?.photoDeliveryStatus ? (
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getPhotoDeliveryStatusColor(lastSession.photoDeliveryStatus as PhotoDeliveryStatus)}`}>
                              {getPhotoDeliveryStatusLabel(lastSession.photoDeliveryStatus as PhotoDeliveryStatus)}
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 border">
                              Sem fotos
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex gap-2 justify-end">
                            <Link href={`/clientes/${client.id}/editar`}>
                            <Button size="sm" variant="outline" className="bg-background text-foreground border-border hover:bg-accent hover:text-accent-foreground dark:bg-background dark:text-foreground dark:border-border dark:hover:bg-accent dark:hover:text-accent-foreground">
                              <Edit className="h-3 w-3 mr-1" />
                              Editar
                            </Button>
                            </Link>
                            <Link href={`/clientes/${client.id}`}>
                              <Button variant="ghost" size="sm" className="text-foreground hover:bg-accent hover:text-accent-foreground dark:text-foreground dark:hover:bg-accent dark:hover:text-accent-foreground">
                                Ver detalhes
                              </Button>
                            </Link>
                            <Button size="sm" variant="destructive" onClick={() => handleDeleteClient(client.id)}>
                              <Trash2 className="h-3 w-3 mr-1" />
                              Excluir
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
      </main>
      <PageFooter />
    </div>
  )
}

export default ClientesPage; 