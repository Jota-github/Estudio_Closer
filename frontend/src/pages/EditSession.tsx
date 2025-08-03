import React, { useState, useEffect } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Textarea } from '../components/ui/textarea';
import { ScrollHeader } from '../components/scroll-header';
import { PageFooter } from '../components/PageFooter';
import { Alert, AlertDescription } from '../components/ui/alert';
import { 
  ArrowLeft, 
  Save,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { ApiService } from '../services/api';
import { Session, SessionStatus, PhotoDeliveryStatus, ServiceType } from '../types';
import { getServiceTypeLabel } from '../utils/helpers';

const EditSessionPage: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    status: '',
    photoDeliveryStatus: ''
  });

  useEffect(() => {
    if (id) {
      fetchSessionDetails();
    }
  }, [id]);

  const fetchSessionDetails = async () => {
    try {
      setLoading(true);
      const response = await ApiService.getSessionById(id as string);
      setSession(response);
      
      // Populate form with current data
      setFormData({
        status: response.status || '',
        photoDeliveryStatus: response.photoDeliveryStatus || ''
      });
    } catch (error) {
      console.error('Erro ao carregar detalhes da sessão:', error);
      setError('Erro ao carregar os detalhes da sessão.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (name: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      // Update session status if changed
      if (formData.status !== session?.status) {
        await ApiService.updateSessionStatus(id as string, formData.status);
      }

      // Update photo delivery status if changed
      if (formData.photoDeliveryStatus !== session?.photoDeliveryStatus) {
        await ApiService.updateSessionPhotoDeliveryStatus(id as string, formData.photoDeliveryStatus);
      }

      setSuccess('Sessão atualizada com sucesso!');
      
      setTimeout(() => {
        router.push(`/servicos/${id}`);
      }, 2000);

    } catch (error: any) {
      console.error('Erro ao atualizar sessão:', error);
      setError(error.message || 'Erro ao atualizar sessão. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Deseja cancelar a edição? Todas as alterações serão perdidas.")) {
      router.push(`/servicos/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <ScrollHeader />
        <main className="flex-1">
          <div className="container py-6">
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    );
  }

  if (error && !session) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <ScrollHeader />
        <main className="flex-1">
          <div className="container py-6">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                {error || 'Sessão não encontrada.'}
              </AlertDescription>
            </Alert>
            <div className="mt-4">
              <Button variant="outline" onClick={() => router.back()}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </div>
          </div>
        </main>
        <PageFooter />
      </div>
    );
  }

  return (
    <>
      <Head>
        <title>Editar Sessão - Closer</title>
        <meta name="description" content="Edite os detalhes da sessão fotográfica" />
      </Head>
    <div className="flex min-h-screen flex-col bg-background">
      <ScrollHeader />
      <main className="flex-1">
        <div className="container py-6">
          {/* Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center">
                <Button variant="ghost" size="sm" className="mr-2" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
                  Cancelar
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Editar Sessão</h1>
              <p className="text-muted-foreground mt-1">
                    {session ? getServiceTypeLabel(session.serviceType) : 'Carregando...'}
              </p>
                </div>
            </div>
          </div>

          {/* Alertas */}
          {error && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {success && (
            <Alert className="mb-6 border-green-500/20 bg-green-500/10">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800 dark:text-green-200">
                {success}
              </AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit}>
            <Card className="max-w-2xl">
              <CardHeader>
                <CardTitle>Status da Sessão</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="status">Status da Sessão</Label>
                  <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={SessionStatus.COMPLETED}>Completada</SelectItem>
                      <SelectItem value={SessionStatus.CANCELLED}>Cancelada</SelectItem>
                      <SelectItem value={SessionStatus.REFUNDED}>Reembolsada</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="photoDeliveryStatus">Status das Fotos</Label>
                  <Select value={formData.photoDeliveryStatus} onValueChange={(value) => handleInputChange('photoDeliveryStatus', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione o status das fotos" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={PhotoDeliveryStatus.NOT_DELIVERED}>Não Entregues</SelectItem>
                      <SelectItem value={PhotoDeliveryStatus.PARTIAL_DELIVERED}>Entrega Parcial</SelectItem>
                      <SelectItem value={PhotoDeliveryStatus.DELIVERED}>Entregues</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Botões de Ação */}
                <div className="flex gap-4 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleCancel}
                    className="flex-1"
                    disabled={saving}
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1"
                    disabled={saving}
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
              </CardContent>
            </Card>
          </form>
        </div>
      </main>
      <PageFooter />
    </div>
    </>
  );
};

export default EditSessionPage; 