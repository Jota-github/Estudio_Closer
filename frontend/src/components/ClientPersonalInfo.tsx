import React from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ClientFormData } from '@/utils/client.utils';

interface ClientPersonalInfoProps {
  formData: ClientFormData;
  onInputChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  isLoading: boolean;
  errors: string[];
}

export const ClientPersonalInfo: React.FC<ClientPersonalInfoProps> = ({
  formData,
  onInputChange,
  onSubmit,
  onCancel,
  isLoading,
  errors,
}) => {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Informações Pessoais</CardTitle>
        <CardDescription>
          Dados pessoais e de contato do cliente.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Exibir erros se houver */}
        {errors.length > 0 && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <h4 className="text-sm font-medium text-red-800 mb-1">
              Corrija os seguintes erros:
            </h4>
            <ul className="text-sm text-red-700 list-disc list-inside">
              {errors.map((error, index) => (
                <li key={index}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Nome do Cliente */}
          <div className="space-y-2">
            <Label htmlFor="nomeCliente">Nome do Cliente *</Label>
            <Input
              id="nomeCliente"
              name="nomeCliente"
              placeholder="Nome completo do cliente"
              value={formData.nomeCliente}
              onChange={onInputChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Email */}
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="email@exemplo.com"
              value={formData.email}
              onChange={onInputChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Celular */}
          <div className="space-y-2">
            <Label htmlFor="celular">Celular *</Label>
            <Input
              id="celular"
              name="celular"
              placeholder="(00) 00000-0000"
              value={formData.celular}
              onChange={onInputChange}
              required
              disabled={isLoading}
            />
          </div>

          {/* Instagram */}
          <div className="space-y-2">
            <Label htmlFor="instagram">Instagram</Label>
            <Input
              id="instagram"
              name="instagram"
              placeholder="@usuario"
              value={formData.instagram}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>

          {/* Endereço */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="endereco">Endereço</Label>
            <Input
              id="endereco"
              name="endereco"
              placeholder="Rua, número, complemento"
              value={formData.endereco}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>

          {/* Cidade */}
          <div className="space-y-2">
            <Label htmlFor="cidade">Cidade</Label>
            <Input
              id="cidade"
              name="cidade"
              placeholder="Belo Jardim"
              value={formData.cidade}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>

          {/* Estado */}
          <div className="space-y-2">
            <Label htmlFor="estado">Estado</Label>
            <Input
              id="estado"
              name="estado"
              placeholder="PE"
              value={formData.estado}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>

          {/* CEP */}
          <div className="space-y-2">
            <Label htmlFor="cep">CEP</Label>
            <Input
              id="cep"
              name="cep"
              placeholder="00000-000"
              value={formData.cep}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>

          {/* Observações */}
          <div className="space-y-2 md:col-span-2">
            <Label htmlFor="observacoes">Observações</Label>
            <Textarea
              id="observacoes"
              name="observacoes"
              placeholder="Informações adicionais sobre o cliente, preferências, alergias, etc."
              rows={4}
              value={formData.observacoes}
              onChange={onInputChange}
              disabled={isLoading}
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-end space-x-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel} 
          disabled={isLoading}
        >
          Cancelar
        </Button>
        <Button 
          type="submit" 
          onClick={onSubmit}
          disabled={isLoading}
        >
          {isLoading ? "Cadastrando..." : "Cadastrar Cliente"}
        </Button>
      </CardFooter>
    </Card>
  );
}; 