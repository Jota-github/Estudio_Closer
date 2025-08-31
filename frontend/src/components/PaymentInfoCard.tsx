import React from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { DollarSign, CreditCard, Plus, Calendar } from "lucide-react";
import { PaymentStatus } from "@/types";
import {
  formatCurrency,
  formatDate,
  getPaymentStatusLabel,
} from "@/utils/helpers";

interface PaymentInfo {
  id: string;
  amount: number;
  status: PaymentStatus;
  method: string;
  dueDate?: string;
  createdAt?: string;
}

interface PaymentInfoCardProps {
  payment?: PaymentInfo;
  sessionId?: string;
  clientId?: string;
  payments?: Array<{
    id: string;
    amount: number;
    status: PaymentStatus;
    method: string;
    createdAt?: string;
  }>;
}

const getPaymentStatusColor = (status: PaymentStatus): string => {
  switch (status) {
    case PaymentStatus.COMPLETED:
      return "bg-green-100 text-green-800 border-green-200";
    case PaymentStatus.PENDING:
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    case PaymentStatus.CANCELLED:
      return "bg-gray-100 text-gray-800 border-gray-200";
    case PaymentStatus.FAILED:
      return "bg-red-100 text-red-800 border-red-200";
    case PaymentStatus.REFUNDED:
      return "bg-blue-100 text-blue-800 border-blue-200";
    default:
      return "bg-gray-100 text-gray-800 border-gray-200";
  }
};

export const PaymentInfoCard: React.FC<PaymentInfoCardProps> = ({
  payment,
  sessionId,
  clientId,
  payments,
}) => {
  if (!payment) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Informações de Pagamento
            </CardTitle>
            <Link
              href={`/clientes/registrar-pagamento?sessionId=${sessionId}&clientId=${clientId}`}
            >
              <Button variant="outline" size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Registrar Pagamento
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-6">
            <DollarSign className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-sm text-muted-foreground mb-3">
              Nenhum pagamento registrado para esta sessão.
            </p>
            <Link
              href={`/clientes/registrar-pagamento?sessionId=${sessionId}&clientId=${clientId}`}
            >
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                Registrar Pagamento
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <DollarSign className="h-5 w-5" />
          Informações de Pagamento
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">
                Valor
              </h4>
              <p className="text-lg font-semibold text-foreground">
                {formatCurrency(payment.amount)}
              </p>
            </div>

            <div>
              <h4 className="text-sm font-medium text-muted-foreground">
                Status
              </h4>
              <Badge className={getPaymentStatusColor(payment.status)}>
                {getPaymentStatusLabel(payment.status)}
              </Badge>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CreditCard className="h-4 w-4 text-muted-foreground" />
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Método
                </h4>
                <p className="text-sm text-foreground">{payment.method}</p>
              </div>
            </div>

            {payment.dueDate && (
              <div className="flex items-center gap-3">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <div>
                  <h4 className="text-sm font-medium text-muted-foreground">
                    Vencimento
                  </h4>
                  <p className="text-sm text-foreground">
                    {formatDate(payment.dueDate)}
                  </p>
                </div>
              </div>
            )}

            {payment.createdAt && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">
                  Data do Pagamento
                </h4>
                <p className="text-sm text-foreground">
                  {formatDate(payment.createdAt)}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Histórico de pagamentos/estornos */}
        {payments && payments.length > 0 && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">
              Histórico
            </h4>
            <div className="space-y-2">
              {payments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-sm"
                >
                  <div className="flex items-center gap-2">
                    <Badge className={getPaymentStatusColor(p.status)}>
                      {getPaymentStatusLabel(p.status)}
                    </Badge>
                    <span>{p.method}</span>
                    {p.createdAt && (
                      <span className="text-muted-foreground">
                        {formatDate(p.createdAt)}
                      </span>
                    )}
                  </div>
                  <div className="font-medium">{formatCurrency(p.amount)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {payment.status !== PaymentStatus.COMPLETED && (
          <div className="pt-4 border-t">
            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                {payment.status === PaymentStatus.PENDING
                  ? "Aguardando confirmação do pagamento"
                  : "Status do pagamento precisa ser atualizado"}
              </p>
              <Link
                href={`/clientes/registrar-pagamento?sessionId=${sessionId}&clientId=${clientId}&amount=${payment.amount}`}
              >
                <Button variant="link" size="sm" className="p-0">
                  Atualizar pagamento →
                </Button>
              </Link>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
