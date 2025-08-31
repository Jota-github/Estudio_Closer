import React from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DollarSign, CreditCard, Calendar } from "lucide-react";
import { PaymentStatus, PaymentMethod } from "@/types";

interface PaymentMethodSelectorProps {
  formData: {
    amount: string;
    method: string;
    status: PaymentStatus;
    dueDate: string;
    installments?: string;
  };
  onInputChange: (name: string, value: string) => void;
}

export const PaymentMethodSelector: React.FC<PaymentMethodSelectorProps> = ({
  formData,
  onInputChange,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {/* Valor */}
      <div className="space-y-2">
        <Label
          htmlFor="amount"
          className="text-sm font-medium text-foreground flex items-center gap-2"
        >
          <DollarSign className="h-4 w-4" />
          Valor (R$) *
        </Label>
        <Input
          id="amount"
          type="number"
          step="0.01"
          value={formData.amount}
          onChange={(e) => onInputChange("amount", e.target.value)}
          placeholder="0,00"
          className="bg-background border-border"
        />
      </div>

      {/* Método de Pagamento */}
      <div className="space-y-2">
        <Label
          htmlFor="method"
          className="text-sm font-medium text-foreground flex items-center gap-2"
        >
          <CreditCard className="h-4 w-4" />
          Método *
        </Label>
        <Select
          value={formData.method}
          onValueChange={(value) => onInputChange("method", value)}
        >
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Selecione método" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={PaymentMethod.PIX}>PIX</SelectItem>
            <SelectItem value={PaymentMethod.DEBIT_CARD}>
              Cartão de Débito
            </SelectItem>
            <SelectItem value={PaymentMethod.CREDIT_CARD}>
              Cartão de Crédito
            </SelectItem>
            <SelectItem value={PaymentMethod.BANK_TRANSFER}>
              Transferência Bancária
            </SelectItem>
            <SelectItem value={PaymentMethod.CASH}>Dinheiro</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Status */}
      <div className="space-y-2">
        <Label htmlFor="status" className="text-sm font-medium text-foreground">
          Status
        </Label>
        <Select
          value={formData.status}
          onValueChange={(value) => onInputChange("status", value)}
        >
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Status do pagamento" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={PaymentStatus.PENDING}>Pendente</SelectItem>
            <SelectItem value={PaymentStatus.COMPLETED}>Pago</SelectItem>
            <SelectItem value={PaymentStatus.CANCELLED}>Cancelado</SelectItem>
            <SelectItem value={PaymentStatus.FAILED}>Falhou</SelectItem>
            <SelectItem value={PaymentStatus.REFUNDED}>Estornado</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Parcelas (apenas cartão de crédito) */}
      {formData.method === PaymentMethod.CREDIT_CARD && (
        <div className="space-y-2">
          <Label
            htmlFor="installments"
            className="text-sm font-medium text-foreground"
          >
            Parcelas (meses)
          </Label>
          <Select
            value={formData.installments || "1"}
            onValueChange={(value) => onInputChange("installments", value)}
          >
            <SelectTrigger className="bg-background border-border">
              <SelectValue placeholder="Quantidade de parcelas" />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, i) => `${i + 1}`).map((val) => (
                <SelectItem key={val} value={val}>
                  {val}x
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

      {/* Data de Vencimento */}
      <div className="space-y-2">
        <Label
          htmlFor="dueDate"
          className="text-sm font-medium text-foreground flex items-center gap-2"
        >
          <Calendar className="h-4 w-4" />
          Vencimento
        </Label>
        <Input
          id="dueDate"
          type="date"
          value={formData.dueDate}
          onChange={(e) => onInputChange("dueDate", e.target.value)}
          className="bg-background border-border"
        />
      </div>
    </div>
  );
};
