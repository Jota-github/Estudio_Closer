import React from 'react';
import Head from 'next/head';
import { Button } from "@/components/ui/button";
import { ScrollHeader } from "@/components/scroll-header";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/router";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { ClienteSelector } from "@/components/cliente-selector";
import { PageFooter } from "@/components/PageFooter";
import { ServicePaymentDetails } from "@/components/ServicePaymentDetails";
import { useServiceForm } from "@/hooks/useServiceForm";
import { ServiceType } from "@/types";

const AdicionarServicoPage: React.FC = () => {
  const router = useRouter();
  const {
    formData,
    isLoading,
    availablePackages,
    totalValue,
    isClient,
    handleInputChange,
    handleServiceTypeChange,
    handlePackageChange,
    handleSubmit,
  } = useServiceForm();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Head>
        <title>Adicionar Serviço - Closer</title>
        <meta name="description" content="Registrar nova sessão ou serviço fotográfico" />
      </Head>

      <ScrollHeader />
      
        <div className="container py-6">
          <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Link href="/servicos">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Adicionar Serviço</h1>
              <p className="text-muted-foreground">Registre uma nova sessão fotográfica</p>
            </div>
          </div>
        </div>
          </div>

      <main className="flex-1 container py-6">
          <Card>
            <CardHeader>
            <CardTitle>Detalhes da Sessão/Serviço</CardTitle>
            <CardDescription>
              Preencha as informações da nova sessão ou serviço
            </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
              {/* === SEÇÃO: CLIENTE === */}
              <div className="space-y-2">
                <Label htmlFor="cliente">Cliente *</Label>
                  <ClienteSelector 
                    onValueChange={(value) => handleInputChange('clientId', value)}
                    value={formData.clientId}
                  />
                </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* === LADO ESQUERDO: DETALHES DO SERVIÇO === */}
                  <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">Informações do Serviço</h3>
                  
                  {/* Tipo de Serviço */}
                    <div className="space-y-2">
                    <Label htmlFor="tipoServico">Tipo de Serviço *</Label>
                      <Select value={formData.serviceType} onValueChange={handleServiceTypeChange}>
                        <SelectTrigger id="tipoServico">
                          <SelectValue placeholder="Selecione o tipo de serviço" />
                        </SelectTrigger>
                        <SelectContent>
                        <SelectItem value={ServiceType.ACOMPANHAMENTO}>Acompanhamento</SelectItem>
                        <SelectItem value={ServiceType.ANIVERSARIO}>Aniversário</SelectItem>
                        <SelectItem value={ServiceType.BOOK}>Book</SelectItem>
                        <SelectItem value={ServiceType.CASAL}>Casal</SelectItem>
                        <SelectItem value={ServiceType.CASAMENTO}>Casamento</SelectItem>
                        <SelectItem value={ServiceType.DIA_DAS_MAES}>Dia das Mães</SelectItem>
                        <SelectItem value={ServiceType.ENSAIO_FAMILIA}>Ensaio Família</SelectItem>
                        <SelectItem value={ServiceType.ENSAIO_FEMININO}>Ensaio Feminino</SelectItem>
                        <SelectItem value={ServiceType.ENSAIO_GESTANTE}>Ensaio Gestante</SelectItem>
                        <SelectItem value={ServiceType.ENSAIO_INFANTIL}>Ensaio Infantil</SelectItem>
                        <SelectItem value={ServiceType.EVENTO}>Evento</SelectItem>
                        <SelectItem value={ServiceType.FORMATURA}>Formatura</SelectItem>
                        <SelectItem value={ServiceType.INSTITUCIONAL}>Institucional</SelectItem>
                        <SelectItem value={ServiceType.MEMORIAS_POLAROID}>Memórias Polaroid</SelectItem>
                        <SelectItem value={ServiceType.NEWBORN}>Newborn</SelectItem>
                        <SelectItem value={ServiceType.PARTO}>Parto</SelectItem>
                        <SelectItem value={ServiceType.SMASH_THE_CAKE}>Smash the Cake</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                  {/* Pacote (se disponível) */}
                    {availablePackages.length > 0 && (
                      <div className="space-y-2">
                        <Label htmlFor="pacote">Pacote</Label>
                        <Select value={formData.packageName} onValueChange={handlePackageChange}>
                          <SelectTrigger id="pacote">
                            <SelectValue placeholder="Selecione o pacote" />
                          </SelectTrigger>
                          <SelectContent>
                            {availablePackages.map((pkg, index) => (
                              <SelectItem key={index} value={pkg.nome}>
                              {pkg.nome} - {pkg.qtdFotos} fotos - R$ {pkg.valor}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                  {/* Quantidade de Fotos */}
                    <div className="space-y-2">
                      <Label htmlFor="qtdFotos">Quantidade de Fotos</Label>
                      <Input 
                        id="qtdFotos" 
                        type="number" 
                        value={formData.qtdFotos}
                        onChange={(e) => handleInputChange('qtdFotos', e.target.value)}
                      placeholder="Ex: 50"
                      />
                    </div>

                  {/* Fotos Entregues */}
                  <div className="flex items-center space-x-2">
                      <Checkbox 
                        id="fotosEntregues"
                        checked={formData.fotosEntregues}
                        onCheckedChange={(checked) => handleInputChange('fotosEntregues', !!checked)}
                      />
                    <Label htmlFor="fotosEntregues">Fotos já foram entregues</Label>
                    </div>
                  </div>

                {/* === LADO DIREITO: VALORES === */}
                  <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-foreground">Valores</h3>
                  
                  {/* Valor */}
                    <div className="space-y-2">
                    <Label htmlFor="valor">Valor (R$) *</Label>
                      <Input 
                        id="valor" 
                        type="number" 
                      step="0.01"
                        value={formData.valor}
                        onChange={(e) => handleInputChange('valor', e.target.value)}
                      placeholder="0.00"
                      required
                      />
                    </div>

                  {/* Desconto */}
                    <div className="space-y-2">
                      <Label htmlFor="desconto">Desconto (R$)</Label>
                      <Input 
                        id="desconto" 
                        type="number" 
                      step="0.01"
                        value={formData.desconto}
                        onChange={(e) => handleInputChange('desconto', e.target.value)}
                      placeholder="0.00"
                      />
                    </div>

                  {/* Total */}
                    <div className="space-y-2">
                      <Label htmlFor="total">Total (R$)</Label>
                      <Input 
                        id="total" 
                        type="number" 
                      value={totalValue.toFixed(2)}
                        readOnly
                      className="font-bold bg-muted"
                      />
                  </div>
                </div>
              </div>

              {/* === SEÇÃO: DETALHES DO PAGAMENTO === */}
              <ServicePaymentDetails
                formData={formData}
                onFormChange={handleInputChange}
                totalValue={totalValue}
                isClient={isClient}
              />

              {/* === SEÇÃO: OBSERVAÇÕES === */}
              <div className="space-y-2">
                  <Label htmlFor="observacoes">Observações</Label>
                  <Textarea 
                    id="observacoes" 
                    value={formData.observacoes}
                    onChange={(e) => handleInputChange('observacoes', e.target.value)}
                  placeholder="Observações sobre a sessão..."
                  rows={3}
                  />
                </div>
              </form>
            </CardContent>

            <CardFooter className="flex justify-end space-x-4">
            <Button
              variant="outline"
              type="button"
              onClick={() => router.push('/servicos')}
              disabled={isLoading}
            >
            Cancelar
          </Button>
            <Button
              type="submit"
              onClick={handleSubmit}
              disabled={isLoading || !formData.clientId || !formData.serviceType || !formData.valor}
            >
              {isLoading ? 'Registrando...' : 'Registrar Sessão'}
              </Button>
            </CardFooter>
          </Card>
      </main>

      <PageFooter />
    </div>
  );
};

export default AdicionarServicoPage; 