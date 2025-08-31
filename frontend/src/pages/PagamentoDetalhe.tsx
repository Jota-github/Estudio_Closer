import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { PageLayout } from "@/components/PageLayout";
import { ApiService } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  ArrowLeft,
  CreditCard,
  Calendar,
  User,
  DollarSign,
} from "lucide-react";
import { formatCurrency, formatDate } from "@/utils/helpers";

interface PaymentDetail {
  id: string;
  amount: number;
  currency: string;
  status: string;
  method: string;
  dueDate?: string;
  createdAt?: string;
  client?: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    name: {
      firstName: string;
      lastName: string;
    };
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
    };
  };
  session?: {
    id: string;
    serviceType: string;
    status: string;
  };
}

interface PagamentoDetalhePageProps {
  paymentId: string;
}

const PagamentoDetalhePage: React.FC<PagamentoDetalhePageProps> = ({
  paymentId,
}) => {
  const router = useRouter();
  const [payment, setPayment] = useState<PaymentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPayment = async () => {
      try {
        setLoading(true);
        const response = await ApiService.getPaymentById(paymentId);
        setPayment(response);
      } catch (err) {
        setError("Erro ao carregar detalhes do pagamento");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    if (paymentId) {
      fetchPayment();
    }
  }, [paymentId]);

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
        return "Pago";
      case "PENDING":
        return "Pendente";
      case "CANCELLED":
        return "Cancelado";
      default:
        return status;
    }
  };

  const getMethodText = (method: string) => {
    switch (method?.toUpperCase()) {
      case "CREDIT_CARD":
        return "Cartão de Crédito";
      case "DEBIT_CARD":
        return "Cartão de Débito";
      case "PIX":
        return "PIX";
      case "CASH":
        return "Dinheiro";
      case "BANK_TRANSFER":
        return "Transferência Bancária";
      default:
        return method;
    }
  };

  if (loading) {
    return (
      <PageLayout title="Carregando..." pageTitle="Detalhes do Pagamento">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-muted-foreground">
            Carregando detalhes...
          </div>
        </div>
      </PageLayout>
    );
  }

  if (error || !payment) {
    return (
      <PageLayout title="Erro" pageTitle="Detalhes do Pagamento">
        <div className="flex flex-col items-center justify-center h-64 space-y-4">
          <div className="text-lg text-red-600">
            {error || "Pagamento não encontrado"}
          </div>
          <Button onClick={() => router.back()} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Detalhes do Pagamento"
      pageTitle="Acompanhar Pagamento"
      pageSubtitle="Informações completas sobre o pagamento"
    >
      <div className="space-y-6">
        {/* Header com ações */}
        <div className="flex items-center justify-between">
          <Button onClick={() => router.back()} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <Badge className={getStatusColor(payment.status)}>
            {getStatusText(payment.status)}
          </Badge>
        </div>

        {/* Grid de cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card Principal - Valor */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Valor do Pagamento
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(payment.amount)}
              </div>
              <p className="text-xs text-muted-foreground">
                Moeda: {payment.currency || "BRL"}
              </p>
            </CardContent>
          </Card>

          {/* Card Método */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Método de Pagamento
              </CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {getMethodText(payment.method)}
              </div>
              <p className="text-xs text-muted-foreground">
                {payment.method === "CREDIT_CARD"
                  ? "Processado automaticamente"
                  : "Aguardando confirmação"}
              </p>
            </CardContent>
          </Card>

          {/* Card Data */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Datas</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div>
                  <div className="text-sm font-medium">Criado em:</div>
                  <div className="text-sm text-muted-foreground">
                    {payment.createdAt ? formatDate(payment.createdAt) : "-"}
                  </div>
                </div>
                {payment.dueDate && (
                  <div>
                    <div className="text-sm font-medium">Vencimento:</div>
                    <div className="text-sm text-muted-foreground">
                      {formatDate(payment.dueDate)}
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Informações do Cliente */}
        {payment.client && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="w-5 h-5 mr-2" />
                Informações do Cliente
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Dados Pessoais</h4>
                  <div className="space-y-1">
                    <p>
                      <span className="font-medium">Nome:</span>{" "}
                      {payment.client.firstName} {payment.client.lastName}
                    </p>
                    <p>
                      <span className="font-medium">Email:</span>{" "}
                      {payment.client.email}
                    </p>
                    <p>
                      <span className="font-medium">Telefone:</span>{" "}
                      {payment.client.phone}
                    </p>
                  </div>
                </div>
                {payment.client.address && (
                  <div>
                    <h4 className="font-medium mb-2">Endereço</h4>
                    <div className="space-y-1">
                      <p>{payment.client.address.street}</p>
                      <p>
                        {payment.client.address.city},{" "}
                        {payment.client.address.state}
                      </p>
                      <p>CEP: {payment.client.address.zipCode}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Informações da Sessão */}
        {payment.session && (
          <Card>
            <CardHeader>
              <CardTitle>Sessão Relacionada</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Tipo de Serviço:</span>{" "}
                  {payment.session.serviceType}
                </p>
                <p>
                  <span className="font-medium">Status da Sessão:</span>{" "}
                  {payment.session.status}
                </p>
                <p>
                  <span className="font-medium">ID da Sessão:</span>{" "}
                  {payment.session.id}
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Informações Técnicas */}
        <Card>
          <CardHeader>
            <CardTitle>Detalhes Técnicos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p>
                  <span className="font-medium">ID do Pagamento:</span>{" "}
                  <code className="text-sm bg-gray-100 px-1 rounded">
                    {payment.id}
                  </code>
                </p>
              </div>
              <div>
                <p>
                  <span className="font-medium">Status Atual:</span>{" "}
                  {getStatusText(payment.status)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </PageLayout>
  );
};

export default PagamentoDetalhePage;
