import React from "react";
import Head from "next/head";
import { Button } from "../components/ui/button";
import { ScrollHeader } from "../components/scroll-header";
import Link from "next/link";
import { ArrowLeft, CheckCircle, AlertCircle } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Alert, AlertDescription } from "../components/ui/alert";
import { ClientSessionSelector } from "../components/ClientSessionSelector";
import { PaymentMethodSelector } from "../components/PaymentMethodSelector";
import { usePaymentForm } from "../hooks/usePaymentForm";

const RegistrarPagamento: React.FC = () => {
  const {
    formData,
    loading,
    clients,
    filteredSessions,
    error,
    success,
    handleInputChange,
    handleSubmit,
    handleCancel,
  } = usePaymentForm();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Head>
        <title>Registrar Pagamento - Closer</title>
        <meta
          name="description"
          content="Registre um novo pagamento para cliente ou sessão"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <ScrollHeader />

      <div className="container py-4">
        <div className="flex items-center gap-4 mb-6">
          <Link href="/servicos">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-semibold text-foreground">
              Registrar Pagamento
            </h1>
            <p className="text-sm text-muted-foreground">
              Registre um novo pagamento
            </p>
          </div>
        </div>
      </div>

      <main className="flex-1 container py-6">
        {/* Notificações */}
        {(error || success) && (
          <Alert
            className={`mb-6 ${
              success
                ? "border-green-500 bg-green-50"
                : "border-red-500 bg-red-50"
            }`}
          >
            {success ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600" />
            )}
            <AlertDescription
              className={success ? "text-green-800" : "text-red-800"}
            >
              {success || error}
            </AlertDescription>
          </Alert>
        )}

        <div className="max-w-4xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>Detalhes do Pagamento</CardTitle>
              <CardDescription>
                Preencha as informações do pagamento que será registrado
              </CardDescription>
            </CardHeader>

            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-8">
                {/* Seleção de Cliente e Sessão */}
                <div>
                  <h3 className="text-lg font-medium text-foreground mb-4">
                    Cliente e Sessão
                  </h3>
                  <ClientSessionSelector
                    formData={{
                      clientId: formData.clientId,
                      sessionId: formData.sessionId,
                    }}
                    clients={clients}
                    filteredSessions={filteredSessions}
                    onInputChange={handleInputChange}
                  />
                </div>

                {/* Detalhes do Pagamento */}
                <div>
                  <h3 className="text-lg font-medium text-foreground mb-4">
                    Detalhes do Pagamento
                  </h3>
                  <PaymentMethodSelector
                    formData={{
                      amount: formData.amount,
                      method: formData.method,
                      status: formData.status,
                      dueDate: formData.dueDate,
                      installments: formData.installments,
                    }}
                    onInputChange={handleInputChange}
                  />
                </div>

                {/* Botões de Ação */}
                <div className="flex gap-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    className="flex-1"
                    disabled={loading}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={
                      loading ||
                      !formData.clientId ||
                      !formData.amount ||
                      !formData.method
                    }
                  >
                    {loading ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Registrando...
                      </div>
                    ) : (
                      <div className="flex items-center">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Registrar Pagamento
                      </div>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Informações Adicionais */}
          <Card className="mt-6 bg-blue-500/10 border-blue-500/20">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="flex items-center justify-center h-8 w-8 rounded-full bg-blue-500/20">
                    <AlertCircle className="h-4 w-4 text-blue-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-sm font-medium text-blue-900">
                    Informações Importantes
                  </h3>
                  <div className="mt-2 text-sm text-blue-800">
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        Verifique todos os dados antes de confirmar o registro
                      </li>
                      <li>
                        A data de vencimento é opcional, mas recomendada para
                        controle
                      </li>
                      <li>
                        Pagamentos registrados podem ser editados posteriormente
                        na lista de serviços
                      </li>
                      <li>Cliente é obrigatório, mas a sessão é opcional</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default RegistrarPagamento;
