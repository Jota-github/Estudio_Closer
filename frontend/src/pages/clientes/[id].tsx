import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";
import { ApiService } from "../../services/api";
import { ScrollHeader } from "../../components/scroll-header";
import { PageFooter } from "../../components/PageFooter";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Camera,
} from "lucide-react";
import Link from "next/link";

const ClienteDetalhesPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);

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

  const handleDelete = async () => {
    if (
      window.confirm(
        "Tem certeza que deseja excluir este cliente? Esta ação não pode ser desfeita."
      )
    ) {
      try {
        await ApiService.deleteClient(id as string);
        alert("Cliente excluído com sucesso!");
        router.push("/clientes");
      } catch (error) {
        console.error("Erro ao excluir cliente:", error);
        alert("Erro ao excluir cliente.");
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
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-muted-foreground">
              Carregando dados do cliente...
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (!client) {
    return (
      <div className="flex min-h-screen flex-col">
        <header className="sticky top-0 z-50 w-full border-b bg-background">
          <div className="container flex h-16 items-center">
            <ScrollHeader />
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center">
          <p>Cliente não encontrado.</p>
        </main>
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
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => router.push("/clientes")}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <h1 className="text-3xl font-bold">Detalhes do Cliente</h1>
            </div>
            <div className="flex gap-2">
              <Link href={`/clientes/${id}/editar`}>
                <Button variant="outline">
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </Button>
              </Link>
              <Button variant="destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4 mr-2" />
                Excluir
              </Button>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Informações Pessoais</CardTitle>
                <CardDescription>Dados básicos do cliente</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Nome completo</p>
                  <p className="text-lg font-medium">
                    {client.firstName} {client.lastName}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <p>{client.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-muted-foreground" />
                  <p>{client.phone}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <p>
                    Cliente desde:{" "}
                    {new Date(client.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Resumo Financeiro</CardTitle>
                <CardDescription>
                  Informações de pagamentos e serviços
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Total de Sessões
                  </span>
                  <span className="font-medium">
                    {client.sessions?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Total de Pagamentos
                  </span>
                  <span className="font-medium">
                    {client.payments?.length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Pagamentos Realizados
                  </span>
                  <span className="font-medium text-green-600">
                    {client.payments?.filter(
                      (p: any) => p.status === "COMPLETED"
                    ).length || 0}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-muted-foreground">
                    Pagamentos Pendentes
                  </span>
                  <span className="font-medium text-yellow-600">
                    {client.payments?.filter((p: any) => p.status === "PENDING")
                      .length || 0}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span className="text-sm font-medium">Valor Total Pago</span>
                  <span className="font-bold text-green-600">
                    R${" "}
                    {(
                      client.payments
                        ?.filter((p: any) => p.status === "COMPLETED")
                        .reduce((acc: number, p: any) => acc + p.amount, 0) || 0
                    ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm font-medium">Valor Pendente</span>
                  <span className="font-bold text-yellow-600">
                    R${" "}
                    {(
                      client.payments
                        ?.filter((p: any) => p.status === "PENDING")
                        .reduce((acc: number, p: any) => acc + p.amount, 0) || 0
                    ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          {client.sessions && client.sessions.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Histórico de Sessões</CardTitle>
                <CardDescription>
                  Todas as sessões fotográficas realizadas
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {client.sessions.map((session: any) => (
                    <div key={session.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-4">
                          <Camera className="h-8 w-8 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{session.serviceType}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(session.createdAt).toLocaleDateString(
                                "pt-BR"
                              )}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">
                            Status: {session.status}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Fotos: {session.photoDeliveryStatus}
                          </p>
                        </div>
                      </div>

                      {/* Histórico de Pagamentos da Sessão */}
                      {session.payments && session.payments.length > 0 && (
                        <div className="mt-3 pt-3 border-t">
                          <h4 className="text-sm font-medium mb-2">
                            Histórico de Pagamentos:
                          </h4>
                          <div className="space-y-2">
                            {session.payments.map((payment: any) => (
                              <div
                                key={payment.id}
                                className="flex items-center justify-between text-sm bg-gray-50 p-2 rounded"
                              >
                                <div className="flex items-center gap-2">
                                  <span
                                    className={`px-2 py-1 rounded text-xs font-medium ${
                                      payment.status === "COMPLETED"
                                        ? "bg-green-100 text-green-800"
                                        : payment.status === "PENDING"
                                        ? "bg-yellow-100 text-yellow-800"
                                        : "bg-gray-100 text-gray-800"
                                    }`}
                                  >
                                    {payment.status === "COMPLETED"
                                      ? "Pago"
                                      : payment.status === "PENDING"
                                      ? "Pendente"
                                      : payment.status}
                                  </span>
                                  <span className="text-gray-600">
                                    {payment.method === "CREDIT_CARD"
                                      ? "Cartão de Crédito"
                                      : payment.method}
                                  </span>
                                  {payment.installmentNumber && (
                                    <span className="text-blue-600 font-medium">
                                      {payment.installmentNumber}/
                                      {payment.totalInstallments}
                                    </span>
                                  )}
                                </div>
                                <div className="text-right">
                                  <p className="font-medium">
                                    R${" "}
                                    {payment.amount.toLocaleString("pt-BR", {
                                      minimumFractionDigits: 2,
                                    })}
                                  </p>
                                  {payment.dueDate && (
                                    <p className="text-xs text-gray-500">
                                      Venc:{" "}
                                      {new Date(
                                        payment.dueDate
                                      ).toLocaleDateString("pt-BR")}
                                    </p>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Resumo da Sessão */}
                          <div className="mt-3 pt-2 border-t bg-blue-50 p-2 rounded">
                            <div className="flex justify-between items-center text-sm">
                              <span className="font-medium">
                                Total da Sessão:
                              </span>
                              <span className="font-bold text-blue-700">
                                R${" "}
                                {session.payments
                                  .reduce(
                                    (sum: number, p: any) => sum + p.amount,
                                    0
                                  )
                                  .toLocaleString("pt-BR", {
                                    minimumFractionDigits: 2,
                                  })}
                              </span>
                            </div>
                            <div className="flex justify-between items-center text-xs text-gray-600 mt-1">
                              <span>
                                {
                                  session.payments.filter(
                                    (p: any) => p.status === "COMPLETED"
                                  ).length
                                }{" "}
                                de {session.payments.length} pagamentos
                                realizados
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Histórico Geral de Pagamentos */}
          {client.payments && client.payments.length > 0 && (
            <Card className="mt-6">
              <CardHeader>
                <CardTitle>Histórico Completo de Pagamentos</CardTitle>
                <CardDescription>
                  Todos os pagamentos do cliente em ordem cronológica
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {client.payments.map((payment: any) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-3 h-3 rounded-full ${
                            payment.status === "COMPLETED"
                              ? "bg-green-500"
                              : payment.status === "PENDING"
                              ? "bg-yellow-500"
                              : "bg-gray-500"
                          }`}
                        ></div>
                        <div>
                          <p className="font-medium">
                            {payment.method === "CREDIT_CARD"
                              ? "Cartão de Crédito"
                              : payment.method}
                            {payment.installmentNumber && (
                              <span className="ml-2 text-blue-600 font-medium">
                                Parcela {payment.installmentNumber}/
                                {payment.totalInstallments}
                              </span>
                            )}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(payment.createdAt).toLocaleDateString(
                              "pt-BR"
                            )}{" "}
                            às{" "}
                            {new Date(payment.createdAt).toLocaleTimeString(
                              "pt-BR",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                              }
                            )}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">
                          R${" "}
                          {payment.amount.toLocaleString("pt-BR", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                        <p
                          className={`text-sm font-medium ${
                            payment.status === "COMPLETED"
                              ? "text-green-600"
                              : payment.status === "PENDING"
                              ? "text-yellow-600"
                              : "text-gray-600"
                          }`}
                        >
                          {payment.status === "COMPLETED"
                            ? "Pago"
                            : payment.status === "PENDING"
                            ? "Pendente"
                            : payment.status}
                        </p>
                        {payment.dueDate && (
                          <p className="text-xs text-gray-500">
                            Venc:{" "}
                            {new Date(payment.dueDate).toLocaleDateString(
                              "pt-BR"
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <PageFooter />
    </div>
  );
};

export default ClienteDetalhesPage;
