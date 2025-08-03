import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { ScrollHeader } from '../components/scroll-header';
import { PageFooter } from '../components/PageFooter';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  ArrowLeft, 
  User, 
  Camera, 
  DollarSign, 
  Calendar, 
  Phone, 
  Mail, 
  Package,
  Edit,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { ApiService } from '../services/api';
import { Session, PaymentStatus } from '../types';
import { 
  formatCurrency, 
  formatDate, 
  getSessionStatusLabel,
  getSessionStatusColor,
  getPhotoDeliveryStatusLabel,
  getPhotoDeliveryStatusColor,
  getServiceTypeLabel
} from '../utils/helpers';
import Link from 'next/link';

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

const SessionDetailsPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [session, setSession] = useState<SessionWithDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchSessionDetails();
    }
  }, [id]);

  const fetchSessionDetails = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getSessionById(id as string);
      setSession(response);
    } catch (error) {
      console.error('Erro ao carregar detalhes da sessão:', error);
      setError('Erro ao carregar os detalhes da sessão.');
    } finally {
      setLoading(false);
    }
  };

  const getPaymentStatusIcon = (payment?: { status: PaymentStatus; dueDate?: string }) => {
    if (!payment) {
      return <XCircle className="h-5 w-5 text-red-500" />;
    }

    switch (payment.status) {
      case PaymentStatus.COMPLETED:
        return <CheckCircle className="h-5 w-5 text-green-500" />;
      case PaymentStatus.PENDING:
        const isOverdue = payment.dueDate && new Date(payment.dueDate) < new Date();
        return isOverdue ? 
          <AlertTriangle className="h-5 w-5 text-red-500" /> :
          <Clock className="h-5 w-5 text-yellow-500" />;
      case PaymentStatus.CANCELLED:
        return <XCircle className="h-5 w-5 text-gray-500" />;
      default:
        return <Clock className="h-5 w-5 text-yellow-500" />;
    }
  };

  const getPaymentStatusText = (payment?: { status: PaymentStatus; dueDate?: string }) => {
    if (!payment) return 'Sem pagamento registrado';

    switch (payment.status) {
      case PaymentStatus.COMPLETED:
        return 'Pagamento concluído';
      case PaymentStatus.PENDING:
        const isOverdue = payment.dueDate && new Date(payment.dueDate) < new Date();
        return isOverdue ? 'Pagamento em atraso' : 'Pagamento pendente';
      case PaymentStatus.CANCELLED:
        return 'Pagamento cancelado';
      default:
        return 'Status indefinido';
    }
  };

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

  if (error || !session) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <ScrollHeader />
        <main className="flex-1">
          <div className="container py-6">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {error || 'Sessão não encontrada.'}
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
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
        <title>Detalhes da Sessão - Closer</title>
        <meta name="description" content="Visualize detalhes completos da sessão fotográfica" />
      </Head>
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollHeader />
      <main className="flex-1">
        <div className="container py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center">
              <Button variant="ghost" size="sm" className="mr-2" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
              <div>
                <h1 className="text-3xl font-bold text-foreground">Detalhes da Sessão</h1>
                <p className="text-muted-foreground mt-1">
                  {getServiceTypeLabel(session.serviceType)} - {session.client?.name ? 
                    `${session.client.name.firstName} ${session.client.name.lastName}` : 
                    'Cliente não identificado'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link href={`/servicos/${session.id}/editar`}>
                <Button>
                  <Edit className="h-4 w-4 mr-2" />
                  Editar Sessão
                </Button>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Informações do Cliente */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {session.client ? (
                  <>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Nome</p>
                      <p className="text-lg font-semibold">
                        {session.client.name.firstName} {session.client.name.lastName}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        E-mail
                      </p>
                      <p className="text-sm">{session.client.email}</p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                        <Phone className="h-4 w-4" />
                        Telefone
                      </p>
                      <p className="text-sm">{session.client.phone}</p>
                    </div>
                    <div className="pt-2">
                      <Link href={`/clientes/${session.client.id}`}>
                        <Button variant="outline" size="sm">
                          Ver perfil completo
                        </Button>
                      </Link>
                    </div>
                  </>
                ) : (
                  <p className="text-muted-foreground">Cliente não encontrado</p>
                )}
              </CardContent>
            </Card>

            {/* Informações da Sessão */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Sessão
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Tipo de Serviço</p>
                  <p className="text-lg font-semibold">{getServiceTypeLabel(session.serviceType)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status da Sessão</p>
                  <Badge className={getSessionStatusColor(session.status)}>
                    {getSessionStatusLabel(session.status)}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status das Fotos</p>
                  <Badge className={getPhotoDeliveryStatusColor(session.photoDeliveryStatus)}>
                    {getPhotoDeliveryStatusLabel(session.photoDeliveryStatus)}
                  </Badge>
                </div>
                {session.totalPhotos && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Progresso das Fotos</p>
                    <p className="text-sm">
                      {session.deliveredPhotos || 0} de {session.totalPhotos} fotos entregues
                    </p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ 
                          width: `${((session.deliveredPhotos || 0) / session.totalPhotos) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </div>
                )}
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Data de Criação</p>
                  <p className="text-sm">
                    {session.createdAt ? formatDate(session.createdAt) : 'Não informado'}
                  </p>
                </div>
                {session.notes && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Observações</p>
                    <p className="text-sm bg-muted p-2 rounded">{session.notes}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Informações de Pagamento */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center gap-3">
                  {getPaymentStatusIcon(session.payment)}
                  <div>
                    <p className="font-medium">{getPaymentStatusText(session.payment)}</p>
                    {session.payment?.dueDate && (
                      <p className="text-sm text-muted-foreground">
                        Vencimento: {formatDate(session.payment.dueDate)}
                      </p>
                    )}
                  </div>
                </div>

                {session.payment ? (
                  <>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Valor</p>
                      <p className="text-xl font-bold text-green-600">
                        {formatCurrency(session.payment.amount)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Método</p>
                      <p className="text-sm capitalize">
                        {session.payment.method.toLowerCase().replace('_', ' ')}
                      </p>
                    </div>
                    {session.payment.createdAt && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Data do Registro</p>
                        <p className="text-sm">{formatDate(session.payment.createdAt)}</p>
                      </div>
                    )}
                    <div className="pt-2">
                      <Link href={`/servicos`}>
                        <Button variant="outline" size="sm">
                          Ver todos os pagamentos
                        </Button>
                      </Link>
                    </div>
                  </>
                ) : (
                  <>
                    {session.price && (
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Valor da Sessão</p>
                        <p className="text-xl font-bold">{formatCurrency(session.price)}</p>
                      </div>
                    )}
                    <div className="pt-2">
                      <Link href={`/clientes/registrar-pagamento?sessionId=${session.id}&clientId=${session.clientId}&amount=${session.price || ''}`}>
                        <Button size="sm">
                          <DollarSign className="h-4 w-4 mr-2" />
                          Registrar Pagamento
                        </Button>
                      </Link>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Timeline / Histórico */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Histórico da Sessão
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {session.createdAt && (
                  <div className="flex items-center gap-3 border-l-2 border-blue-200 pl-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <p className="font-medium">Sessão criada</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(session.createdAt)}
                      </p>
                    </div>
                  </div>
                )}
                
                {session.payment?.createdAt && (
                  <div className="flex items-center gap-3 border-l-2 border-green-200 pl-4">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <p className="font-medium">Pagamento registrado</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(session.payment.createdAt)} - {formatCurrency(session.payment.amount)}
                      </p>
                    </div>
                  </div>
                )}

                {session.updatedAt && session.updatedAt !== session.createdAt && (
                  <div className="flex items-center gap-3 border-l-2 border-gray-200 pl-4">
                    <div className="w-2 h-2 bg-gray-500 rounded-full"></div>
                    <div>
                      <p className="font-medium">Última atualização</p>
                      <p className="text-sm text-muted-foreground">
                        {formatDate(session.updatedAt)}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <PageFooter />
    </div>
    </>
  );
};

export default SessionDetailsPage; 