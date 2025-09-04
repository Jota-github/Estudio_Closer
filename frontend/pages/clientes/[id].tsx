import React, { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { Button } from "../../src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../src/components/ui/card";
import { ApiService } from "../../src/services/api";
import { ScrollHeader } from "../../src/components/scroll-header";
import { PageFooter } from "../../src/components/PageFooter";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Mail,
  Phone,
  Calendar,
  Camera,
  Instagram,
  MapPin,
  User,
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
                <CardTitle>Foto do Cliente</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center space-y-4">
                <div className="w-32 h-32 border-2 border-dashed border-border rounded-full flex items-center justify-center bg-muted overflow-hidden">
                  {client.photoUrl ? (
                    <img
                      src={client.photoUrl}
                      alt={`${client.firstName} ${client.lastName}`}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-12 h-12 text-muted-foreground" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground text-center">
                  {client.photoUrl
                    ? "Foto do cliente"
                    : "Nenhuma foto cadastrada"}
                </p>
              </CardContent>
            </Card>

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
                {client.instagram && (
                  <div className="flex items-center gap-2">
                    <Instagram className="h-4 w-4 text-muted-foreground" />
                    <p>{client.instagram}</p>
                  </div>
                )}
                {(client.street || client.city || client.state) && (
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <div>
                      {client.street && <p>{client.street}</p>}
                      {(client.city || client.state || client.zipCode) && (
                        <p className="text-sm text-muted-foreground">
                          {[client.city, client.state, client.zipCode]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      )}
                    </div>
                  </div>
                )}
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
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-foreground">
                      Valor Total Gasto
                    </span>
                    <span className="text-2xl font-bold text-green-600">
                      R${" "}
                      {(
                        client.payments?.reduce(
                          (acc: number, p: any) => acc + p.amount,
                          0
                        ) || 0
                      ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Pagamentos Pendentes
                    </p>
                    <p className="text-lg font-semibold text-yellow-600">
                      {client.payments?.filter(
                        (p: any) => p.status === "PENDING"
                      ).length || 0}
                    </p>
                  </div>
                  <div className="text-center p-3 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">
                      Pagamentos Pagos
                    </p>
                    <p className="text-lg font-semibold text-green-600">
                      {client.payments?.filter((p: any) => p.status === "PAID")
                        .length || 0}
                    </p>
                  </div>
                </div>
                <div className="flex justify-center mt-4">
                  <Link href={`/clientes/${id}/historico`}>
                    <Button variant="outline" className="w-full">
                      <Camera className="h-4 w-4 mr-2" />
                      Ver Histórico Completo
                    </Button>
                  </Link>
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
                    <div
                      key={session.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <Camera className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <p className="font-medium">{session.serviceType}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">
                          {session.payment?.amount
                            ? `R$ ${session.payment.amount.toLocaleString(
                                "pt-BR",
                                { minimumFractionDigits: 2 }
                              )}`
                            : "Sem pagamento"}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {session.status}
                        </p>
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
