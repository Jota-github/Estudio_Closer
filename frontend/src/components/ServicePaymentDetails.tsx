import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { PaymentMethod, PaymentStatus } from "@/types";
import { calculateInstallmentValues, calculateTotalWithInterest, formatDate, calculateDueDate } from '@/utils/payment.utils';

interface FormData {
  paymentMethod: PaymentMethod;
  installments: number;
  interestRate: number;
  paymentStatus: PaymentStatus;
  serviceDate: string;
  isServiceToday: boolean;
  valor: string;
  desconto: string;
}

interface ServicePaymentDetailsProps {
  formData: FormData;
  onFormChange: (field: string, value: any) => void;
  totalValue: number;
  isClient: boolean;
}

export const ServicePaymentDetails: React.FC<ServicePaymentDetailsProps> = ({
  formData,
  onFormChange,
  totalValue,
  isClient,
}) => {
  const installmentValues = calculateInstallmentValues(totalValue, formData.installments, formData.interestRate);
  const totalWithInterest = calculateTotalWithInterest(installmentValues);

  return (
    <div className="space-y-4 border-t pt-4">
      <h3 className="text-lg font-semibold text-foreground">Detalhes do Pagamento</h3>

      {/* Inputs de Pagamento */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Método de Pagamento */}
        <div className="space-y-2">
          <Label htmlFor="paymentMethod">Método de Pagamento</Label>
          <Select value={formData.paymentMethod} onValueChange={(value) => onFormChange('paymentMethod', value)}>
            <SelectTrigger id="paymentMethod">
              <SelectValue placeholder="Selecione o método" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={PaymentMethod.PIX}>PIX</SelectItem>
              <SelectItem value={PaymentMethod.CASH}>Dinheiro</SelectItem>
              <SelectItem value={PaymentMethod.DEBIT_CARD}>Cartão de Débito</SelectItem>
              <SelectItem value={PaymentMethod.CREDIT_CARD}>Cartão de Crédito</SelectItem>
              <SelectItem value={PaymentMethod.BANK_TRANSFER}>Transferência</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Número de Parcelas (apenas para cartão de crédito) */}
        {formData.paymentMethod === PaymentMethod.CREDIT_CARD && (
          <div className="space-y-2">
            <Label htmlFor="installments">Número de Parcelas</Label>
            <Select value={formData.installments.toString()} onValueChange={(value) => onFormChange('installments', parseInt(value))}>
              <SelectTrigger id="installments">
                <SelectValue placeholder="Parcelas" />
              </SelectTrigger>
              <SelectContent>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                  <SelectItem key={num} value={num.toString()}>
                    {num}x
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Taxa de Juros (apenas para cartão de crédito com mais de 2 parcelas) */}
        {formData.paymentMethod === PaymentMethod.CREDIT_CARD && formData.installments > 2 && (
          <div className="space-y-2">
            <Label htmlFor="interestRate">Taxa de Juros (% ao mês)</Label>
            <Select value={formData.interestRate.toString()} onValueChange={(value) => onFormChange('interestRate', parseFloat(value))}>
              <SelectTrigger id="interestRate">
                <SelectValue placeholder="Taxa" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1.99">1,99%</SelectItem>
                <SelectItem value="2.5">2,5%</SelectItem>
                <SelectItem value="3.0">3,0%</SelectItem>
                <SelectItem value="3.5">3,5%</SelectItem>
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Status do Pagamento */}
        <div className="space-y-2">
          <Label htmlFor="paymentStatus">Status do Pagamento</Label>
          <Select value={formData.paymentStatus} onValueChange={(value) => onFormChange('paymentStatus', value)}>
            <SelectTrigger id="paymentStatus">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={PaymentStatus.PENDING}>Pendente</SelectItem>
              <SelectItem value={PaymentStatus.COMPLETED}>Pago</SelectItem>
              <SelectItem value={PaymentStatus.CANCELLED}>Cancelado</SelectItem>
              <SelectItem value={PaymentStatus.FAILED}>Falhou</SelectItem>
              <SelectItem value={PaymentStatus.REFUNDED}>Reembolsado</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Data do Serviço */}
      <div className="space-y-4">
        <div className="flex items-center space-x-2 mb-2">
          <Checkbox
            id="isServiceToday"
            checked={formData.isServiceToday}
            onCheckedChange={(checked) => {
              onFormChange('isServiceToday', !!checked);
              if (checked) {
                onFormChange('serviceDate', new Date().toISOString().split('T')[0]);
              }
            }}
          />
          <Label htmlFor="isServiceToday">Serviço realizado hoje</Label>
        </div>

        <div className="space-y-2">
          <Label htmlFor="serviceDate">Data do Serviço</Label>
          <Input
            id="serviceDate"
            type="date"
            value={formData.serviceDate}
            onChange={(e) => onFormChange('serviceDate', e.target.value)}
            className="w-full"
            disabled={formData.isServiceToday}
          />
        </div>
      </div>

      {/* Detalhamento do Parcelamento */}
      {formData.paymentMethod === PaymentMethod.CREDIT_CARD && formData.installments > 1 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-3">
          <p className="text-sm font-medium text-blue-900">
            💳 Parcelamento no Cartão de Crédito ({formData.installments}x)
          </p>
          <div className="space-y-1">
            {isClient && installmentValues.map((value, index) => (
              <div key={index} className="flex justify-between text-xs text-blue-700">
                <span className="flex-1">
                  {index + 1}ª parcela{index >= 2 ? ` (c/ ${formData.interestRate}% juros)` : ' (sem juros)'}:
                </span>
                <span className="text-blue-600 mx-2">
                  {calculateDueDate(formData.serviceDate, index + 1)}
                </span>
                <span className="font-medium">R$ {value.toFixed(2)}</span>
              </div>
            ))}
          </div>
          
          <div className="border-t border-blue-300 pt-2 mt-2">
            <div className="flex justify-between text-sm font-medium text-blue-900">
              <span>Total com Juros:</span>
              <span>R$ {totalWithInterest.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-blue-700">
              <span>Valor Original:</span>
              <span>R$ {totalValue.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-blue-700">
              <span>Juros Total:</span>
              <span>R$ {(totalWithInterest - totalValue).toFixed(2)}</span>
            </div>
          </div>

          {!formData.isServiceToday && (
            <div className="border-t border-blue-300 pt-2 mt-2">
              <p className="text-xs text-blue-600">
                <strong>📅 Serviço realizado em:</strong> {isClient ? formatDate(formData.serviceDate) : '...'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Aviso de Juros */}
      {formData.paymentMethod === PaymentMethod.CREDIT_CARD && formData.installments > 2 && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-800">
            <strong>ℹ️ Política de Juros:</strong> Juros de {formData.interestRate}% ao mês são aplicados apenas a partir da 3ª parcela. 
            As duas primeiras parcelas são sem juros.
          </p>
        </div>
      )}

      {/* Info de Pagamento Único */}
      {(formData.paymentMethod !== PaymentMethod.CREDIT_CARD || formData.installments === 1) && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <p className="text-xs text-green-800">
            <strong>💰 Pagamento Único:</strong> Vencimento em {isClient ? calculateDueDate(formData.serviceDate, 1) : '...'} (1 mês após o serviço)
          </p>
          {!formData.isServiceToday && (
            <p className="text-xs text-green-600 mt-1">
              <strong>📅 Serviço realizado em:</strong> {isClient ? formatDate(formData.serviceDate) : '...'}
            </p>
          )}
        </div>
      )}
    </div>
  );
}; 