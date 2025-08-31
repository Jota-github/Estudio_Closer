import React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Save } from "lucide-react";
import { Input } from "@/components/ui/input";
import { SessionStatus, PhotoDeliveryStatus } from "@/types";

interface SessionEditFormProps {
  formData: {
    status: string;
    photoDeliveryStatus: string;
  };
  onInputChange: (name: string, value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  saving: boolean;
  hasChanges: boolean;
  onRefund?: () => void;
  canRefund?: boolean;
  refunding?: boolean;
  refundAmount?: string;
  onRefundAmountChange?: (value: string) => void;
  onPartialRefund?: () => void;
}

export const SessionEditForm: React.FC<SessionEditFormProps> = ({
  formData,
  onInputChange,
  onSubmit,
  onCancel,
  saving,
  hasChanges,
  onRefund,
  canRefund,
  refunding,
  refundAmount,
  onRefundAmountChange,
  onPartialRefund,
}) => {
  return (
    <form onSubmit={onSubmit}>
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Status da Sessão</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status da Sessão */}
          <div className="space-y-2">
            <Label htmlFor="status">Status da Sessão</Label>
            <Select
              value={formData.status}
              onValueChange={(value) => onInputChange("status", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SessionStatus.COMPLETED}>
                  Completada
                </SelectItem>
                <SelectItem value={SessionStatus.CANCELLED}>
                  Cancelada
                </SelectItem>
                <SelectItem value={SessionStatus.REFUNDED}>
                  Reembolsada
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Status das Fotos */}
          <div className="space-y-2">
            <Label htmlFor="photoDeliveryStatus">Status das Fotos</Label>
            <Select
              value={formData.photoDeliveryStatus}
              onValueChange={(value) =>
                onInputChange("photoDeliveryStatus", value)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o status das fotos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={PhotoDeliveryStatus.NOT_DELIVERED}>
                  Não Entregues
                </SelectItem>
                <SelectItem value={PhotoDeliveryStatus.PARTIAL_DELIVERED}>
                  Entrega Parcial
                </SelectItem>
                <SelectItem value={PhotoDeliveryStatus.DELIVERED}>
                  Entregues
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Actions */}
          <div className="flex gap-4 pt-4 flex-col sm:flex-row">
            {canRefund && (
              <div className="flex flex-col sm:flex-row gap-3 w-full">
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="Valor da devolução (R$)"
                  value={refundAmount || ""}
                  onChange={(e) => onRefundAmountChange?.(e.target.value)}
                  className="flex-1"
                  disabled={saving || refunding}
                />
                <div className="flex gap-3 w-full sm:w-auto">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onPartialRefund}
                    className="flex-1 sm:flex-none border-amber-500 text-amber-600 hover:text-amber-700"
                    disabled={saving || refunding}
                  >
                    {refunding ? "Processando..." : "Devolver parcial"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onRefund}
                    className="flex-1 sm:flex-none border-red-500 text-red-600 hover:text-red-700"
                    disabled={saving || refunding}
                  >
                    {refunding ? "Processando..." : "Devolver total"}
                  </Button>
                </div>
              </div>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              className="flex-1"
              disabled={saving}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1"
              disabled={saving || !hasChanges}
            >
              {saving ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </div>
              ) : (
                <div className="flex items-center">
                  <Save className="h-4 w-4 mr-2" />
                  Salvar Alterações
                </div>
              )}
            </Button>
          </div>

          {/* Indicator for unsaved changes */}
          {hasChanges && !saving && (
            <div className="text-sm text-muted-foreground border-l-2 border-orange-500 pl-3">
              ⚠️ Você tem alterações não salvas
            </div>
          )}
        </CardContent>
      </Card>
    </form>
  );
};
