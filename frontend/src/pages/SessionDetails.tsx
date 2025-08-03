import React from 'react';
import Head from 'next/head';
import { Button } from '../components/ui/button';
import { ScrollHeader } from '../components/scroll-header';
import { PageFooter } from '../components/PageFooter';
import { Alert, AlertDescription } from '../components/ui/alert';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { SessionInfoCard } from '../components/SessionInfoCard';
import { ClientInfoCard } from '../components/ClientInfoCard';
import { PaymentInfoCard } from '../components/PaymentInfoCard';
import { useSessionDetails } from '../hooks/useSessionDetails';
import Link from 'next/link';

const SessionDetailsPage: React.FC = () => {
  const {
    session,
    loading,
    error,
    goBack,
    editSession,
  } = useSessionDetails();

  if (loading) {
    return <LoadingSpinner message="Carregando detalhes da sessão..." />;
  }

  if (error) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Head>
          <title>Erro - Closer</title>
        </Head>
        
        <ScrollHeader />
        
        <main className="flex-1 container py-6">
          <div className="max-w-2xl mx-auto text-center">
            <Alert className="border-red-500 bg-red-50">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800">
                {error}
              </AlertDescription>
            </Alert>
            
            <div className="mt-6">
              <Button onClick={goBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar aos Serviços
              </Button>
            </div>
          </div>
        </main>
        
        <PageFooter />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <Head>
          <title>Sessão não encontrada - Closer</title>
        </Head>
        
        <ScrollHeader />
        
        <main className="flex-1 container py-6">
          <div className="max-w-2xl mx-auto text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Sessão não encontrada</h1>
            <p className="text-muted-foreground mb-6">
              A sessão que você está procurando não existe ou foi removida.
            </p>
            
            <Button onClick={goBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar aos Serviços
              </Button>
          </div>
        </main>
        
        <PageFooter />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Head>
        <title>Detalhes da Sessão - Closer</title>
        <meta name="description" content="Visualize os detalhes completos da sessão" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ScrollHeader />
      
      <div className="container py-4">
        <div className="flex items-center gap-4 mb-6">
          <Button variant="ghost" size="sm" onClick={goBack}>
            <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
            <h1 className="text-xl font-semibold text-foreground">Detalhes da Sessão</h1>
            <p className="text-sm text-muted-foreground">
              Visualize e gerencie informações da sessão
                </p>
              </div>
            </div>
          </div>

      <main className="flex-1 container py-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Informações da Sessão */}
          <SessionInfoCard session={session} onEdit={editSession} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Informações do Cliente */}
            <ClientInfoCard client={session.client} />

            {/* Informações de Pagamento */}
            <PaymentInfoCard 
              payment={session.payment} 
              sessionId={session.id}
              clientId={session.clientId}
            />
                </div>

          {/* Ações Rápidas */}
          <div className="bg-muted/50 rounded-lg p-6">
            <h3 className="text-lg font-medium text-foreground mb-4">Ações Rápidas</h3>
            <div className="flex flex-wrap gap-3">
              <Button variant="outline" onClick={editSession}>
                Editar Status da Sessão
              </Button>
              
              {session.client && (
                <Link href={`/clientes/${session.client.id}`}>
                  <Button variant="outline">
                    Ver Perfil do Cliente
                        </Button>
                      </Link>
                    )}
              
                      <Link href={`/clientes/registrar-pagamento?sessionId=${session.id}&clientId=${session.clientId}&amount=${session.price || ''}`}>
                <Button variant="outline">
                  {session.payment ? 'Atualizar Pagamento' : 'Registrar Pagamento'}
                </Button>
              </Link>
              
              <Link href="/servicos">
                <Button variant="outline">
                  Ver Todas as Sessões
                        </Button>
                      </Link>
                    </div>
          </div>
        </div>
      </main>

      <PageFooter />
    </div>
  );
};

export default SessionDetailsPage; 