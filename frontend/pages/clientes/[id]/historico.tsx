import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import { Button } from "../../../src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../src/components/ui/card";
import { Badge } from "../../../src/components/ui/badge";
import { Separator } from "../../../src/components/ui/separator";
import { ApiService } from "../../../src/services/api";
import { ScrollHeader } from "../../../src/components/scroll-header";
import { PageFooter } from "../../../src/components/PageFooter";
import {
  ArrowLeft,
  Camera,
  Calendar,
  CreditCard,
  DollarSign,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";

interface Session {
  id: string;
  serviceType: string;
  location: string;
  date: string;
  status: string;
  observations: string;
  createdAt: string;
  payment?: {
    id: string;
    amount: number;
    status: string;
    method: string;
    dueDate: string;
  };
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  sessions: Session[];
  payments: any[];
}

const ClienteHistoricoPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [client, setClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");

  useEffect(() => {
    if (id) {
      const fetchClient = async () => {
        try {
          const data = await ApiService.getClientById(id as string);
          setClient(data);
        } catch (error) {
          console.error("Erro ao buscar cliente:", error);
          alert("Cliente não encontrado.");
          router.push("/clientes");
        } finally {
          setLoading(false);
        }
      };
      fetchClient();
    }
  }, [id, router]);

  const getStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "completed":
      case "concluido":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Concluído
          </Badge>
        );
      case "pending":
      case "pendente":
        return (
          <Badge variant="default" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Pendente
          </Badge>
        );
      case "cancelled":
      case "cancelado":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Cancelado
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            <AlertCircle className="h-3 w-3 mr-1" />
            {status}
          </Badge>
        );
    }
  };

  const getPaymentStatusBadge = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
      case "pago":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            Pago
          </Badge>
        );
      case "pending":
      case "pendente":
        return (
          <Badge variant="default" className="bg-yellow-100 text-yellow-800">
            Pendente
          </Badge>
        );
      case "overdue":
      case "vencido":
        return <Badge variant="destructive">Vencido</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const filteredSessions =
    client?.sessions?.filter((session) => {
      if (filter === "all") return true;
      if (filter === "completed")
        return (
          session.status.toLowerCase() === "completed" ||
          session.status.toLowerCase() === "concluido"
        );
      if (filter === "pending")
        return (
          session.status.toLowerCase() === "pending" ||
          session.status.toLowerCase() === "pendente"
        );
      return true;
    }) || [];

  const totalValue =
    client?.payments?.reduce((acc: number, p: any) => acc + p.amount, 0) || 0;
  const paidValue =
    client?.payments
      ?.filter((p: any) => p.status === "PAID")
      .reduce((acc: number, p: any) => acc + p.amount, 0) || 0;
  const pendingValue = totalValue - paidValue;

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col">
        <Head>
          <title>Histórico de Serviços - Closer</title>
        </Head>
        <ScrollHeader />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">
              Carregando histórico do cliente...
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex min-h-screen flex-col">
        <Head>
          <title>Cliente não encontrado - Closer</title>
        </Head>
        <ScrollHeader />
        <main className="flex-1 flex items-center justify-center">
          <p>Cliente não encontrado.</p>
        </main>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Head>
        <title>
          Histórico de {client.firstName} {client.lastName} - Closer
        </title>
        <meta
          name="description"
          content={`Histórico completo de serviços do cliente ${client.firstName} ${client.lastName}`}
        />
      </Head>

      <ScrollHeader />

      <main className="flex-1">
        <div className="container py-6">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push(`/clientes/${id}`)}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-3xl font-bold">Histórico de Serviços</h1>
                <p className="text-muted-foreground">
                  {client.firstName} {client.lastName}
                </p>
              </div>
            </div>
          </div>

          {/* Resumo Financeiro */}
          <div className="grid gap-4 md:grid-cols-3 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Total</p>
                    <p className="text-2xl font-bold text-green-600">
                      R${" "}
                      {totalValue.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">Valor Pago</p>
                    <p className="text-2xl font-bold text-green-600">
                      R${" "}
                      {paidValue.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-2">
                  <Clock className="h-8 w-8 text-yellow-600" />
                  <div>
                    <p className="text-sm text-muted-foreground">
                      Valor Pendente
                    </p>
                    <p className="text-2xl font-bold text-yellow-600">
                      R${" "}
                      {pendingValue.toLocaleString("pt-BR", {
                        minimumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filtros */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Filtrar Serviços</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Button
                  variant={filter === "all" ? "default" : "outline"}
                  onClick={() => setFilter("all")}
                >
                  Todos ({client.sessions?.length || 0})
                </Button>
                <Button
                  variant={filter === "completed" ? "default" : "outline"}
                  onClick={() => setFilter("completed")}
                >
                  Concluídos (
                  {client.sessions?.filter(
                    (s) =>
                      s.status.toLowerCase() === "completed" ||
                      s.status.toLowerCase() === "concluido"
                  ).length || 0}
                  )
                </Button>
                <Button
                  variant={filter === "pending" ? "default" : "outline"}
                  onClick={() => setFilter("pending")}
                >
                  Pendentes (
                  {client.sessions?.filter(
                    (s) =>
                      s.status.toLowerCase() === "pending" ||
                      s.status.toLowerCase() === "pendente"
                  ).length || 0}
                  )
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Lista de Serviços */}
          <Card>
            <CardHeader>
              <CardTitle>Histórico de Sessões Fotográficas</CardTitle>
              <CardDescription>
                Todas as sessões e serviços contratados por {client.firstName}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {filteredSessions.length === 0 ? (
                <div className="text-center py-8">
                  <Camera className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Nenhum serviço encontrado para este filtro.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredSessions.map((session: Session, index: number) => (
                    <div key={session.id}>
                      <div className="flex flex-col md:flex-row md:items-center gap-4 p-4 border rounded-lg bg-card">
                        <div className="flex-shrink-0">
                          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                            <Camera className="h-8 w-8 text-primary" />
                          </div>
                        </div>

                        <div className="flex-1 space-y-2">
                          <div className="flex flex-col md:flex-row md:items-center gap-2">
                            <h3 className="text-lg font-semibold">
                              {session.serviceType}
                            </h3>
                            {getStatusBadge(session.status)}
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                            {session.location && (
                              <div className="flex items-center gap-1">
                                <MapPin className="h-4 w-4" />
                                <span>{session.location}</span>
                              </div>
                            )}
                            {session.date && (
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                <span>
                                  {new Date(session.date).toLocaleDateString(
                                    "pt-BR"
                                  )}
                                </span>
                              </div>
                            )}
                          </div>

                          {session.observations && (
                            <p className="text-sm text-muted-foreground italic">
                              {session.observations}
                            </p>
                          )}
                        </div>

                        <div className="flex-shrink-0 text-right">
                          {session.payment ? (
                            <div className="space-y-1">
                              <p className="text-lg font-bold">
                                R${" "}
                                {session.payment.amount.toLocaleString(
                                  "pt-BR",
                                  { minimumFractionDigits: 2 }
                                )}
                              </p>
                              {getPaymentStatusBadge(session.payment.status)}
                              <p className="text-xs text-muted-foreground">
                                {session.payment.method}
                              </p>
                            </div>
                          ) : (
                            <div className="text-center">
                              <p className="text-sm text-muted-foreground">
                                Sem pagamento
                              </p>
                              <Badge variant="outline">Gratuito</Badge>
                            </div>
                          )}
                        </div>
                      </div>

                      {index < filteredSessions.length - 1 && (
                        <Separator className="my-4" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ações */}
          <div className="flex gap-2 mt-6">
            <Link href={`/clientes/${id}`}>
              <Button variant="outline">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar ao Perfil
              </Button>
            </Link>
            <Link href={`/clientes/${id}/adicionar-servico`}>
              <Button>
                <Camera className="h-4 w-4 mr-2" />
                Adicionar Novo Serviço
              </Button>
            </Link>
          </div>
        </div>
      </main>

      <PageFooter />
    </div>
  );
};

export default ClienteHistoricoPage;
