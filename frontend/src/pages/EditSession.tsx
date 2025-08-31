import React from "react";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Button } from "../components/ui/button";
import { AlertTriangle, CheckCircle } from "lucide-react";
import { PageLayout } from "../components/PageLayout";
import { SessionEditForm } from "../components/SessionEditForm";
import { useEditSession } from "../hooks/useEditSession";
import { getServiceTypeLabel } from "../utils/helpers";
import { LoadingSpinner } from "../components/LoadingSpinner";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Input } from "../components/ui/input";
import { formatCurrency } from "../utils/helpers";

const EditSessionPage: React.FC = () => {
  const {
    session,
    formData,
    loading,
    saving,
    refunding,
    refundAmount,
    setRefundAmount,
    refundableRemaining,
    error,
    success,
    handleInputChange,
    handleSubmit,
    handleCancel,
    hasChanges,
    clearMessages,
    handleRefund,
    handlePartialRefund,
    canRefund,
  } = useEditSession();

  // Loading state
  if (loading) {
    return <LoadingSpinner message="Carregando detalhes da sessão..." />;
  }

  // Error state when session not found
  if (error && !session) {
    return (
      <PageLayout
        title="Erro"
        description="Erro ao carregar sessão"
        pageTitle="Sessão não encontrada"
        showBackButton
      >
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error || "Sessão não encontrada."}
          </AlertDescription>
        </Alert>
      </PageLayout>
    );
  }

  return (
    <PageLayout
      title="Editar Sessão"
      description="Edite os detalhes da sessão fotográfica"
      pageTitle="Editar Sessão"
      pageSubtitle={
        session ? getServiceTypeLabel(session.serviceType) : "Carregando..."
      }
      showBackButton
    >
      {/* Error Alert */}
      {error && (
        <Alert variant="destructive" className="mb-6">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            {error}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMessages}
              className="ml-2"
            >
              Fechar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Success Alert */}
      {success && (
        <Alert className="mb-6 border-green-500/20 bg-green-500/10">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800 dark:text-green-200">
            {success}
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMessages}
              className="ml-2 text-green-800 hover:text-green-900"
            >
              Fechar
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Edit Form */}
      {canRefund && (
        <Card className="max-w-2xl mb-6">
          <CardHeader>
            <CardTitle>Devolução</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-sm text-muted-foreground">
              Disponível para estorno:{" "}
              <span className="font-medium text-foreground">
                {formatCurrency(refundableRemaining)}
              </span>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                type="number"
                step="0.01"
                min="0"
                placeholder="Valor da devolução (R$)"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                disabled={refunding}
              />
              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handlePartialRefund}
                  disabled={refunding}
                  className="border-amber-500 text-amber-600 hover:text-amber-700"
                >
                  {refunding ? "Processando..." : "Devolver parcial"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleRefund}
                  disabled={refunding}
                  className="border-red-500 text-red-600 hover:text-red-700"
                >
                  {refunding ? "Processando..." : "Devolver total"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <SessionEditForm
        formData={formData}
        onInputChange={handleInputChange}
        onSubmit={handleSubmit}
        onCancel={handleCancel}
        saving={saving}
        hasChanges={hasChanges()}
        onRefund={handleRefund}
        canRefund={canRefund}
        refunding={refunding}
        refundAmount={refundAmount}
        onRefundAmountChange={setRefundAmount}
        onPartialRefund={handlePartialRefund}
      />

      {/* Session Info Card */}
      {session && (
        <div className="mt-6 max-w-2xl">
          <div className="bg-muted/50 rounded-lg p-4">
            <h3 className="text-sm font-medium text-muted-foreground mb-2">
              Informações da Sessão
            </h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium">Tipo:</span>{" "}
                {getServiceTypeLabel(session.serviceType)}
              </div>
              <div>
                <span className="font-medium">ID:</span> {session.id}
              </div>
              <div>
                <span className="font-medium">Status Atual:</span>{" "}
                {session.status}
              </div>
              <div>
                <span className="font-medium">Fotos:</span>{" "}
                {session.photoDeliveryStatus}
              </div>
            </div>
          </div>
        </div>
      )}
    </PageLayout>
  );
};

export default EditSessionPage;
