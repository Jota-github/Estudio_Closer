import React from "react";
import Head from "next/head";
import { Button } from "../components/ui/button";
import { ScrollHeader } from "../components/scroll-header";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "../components/ui/card";
import { useRouter } from "next/router";
import { PageFooter } from "../components/PageFooter";
import { useClientForm } from "../hooks/useClientForm";
import { ClientImageUpload } from "../components/ClientImageUpload";
import { ClientPersonalInfo } from "../components/ClientPersonalInfo";

const CadastroClientePage: React.FC = () => {
  const router = useRouter();
  const {
    formData,
    selectedImage,
    isLoading,
    errors,
    handleInputChange,
    handleAddressChange,
    handleImageUpload,
    handleSubmit,
    handleCancel,
    clearImage,
  } = useClientForm();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Head>
        <title>Cadastrar Cliente - Closer</title>
        <meta
          name="description"
          content="Cadastre novos clientes no sistema do Estudio Closer"
        />
      </Head>

      <ScrollHeader />

      <main className="flex-1">
        <div className="container py-6">
          <div className="flex items-center mb-6">
            <Button
              variant="ghost"
              size="sm"
              className="mr-2"
              onClick={() => router.back()}
              disabled={isLoading}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Voltar
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Cadastrar Novo Cliente</h1>
              <p className="text-muted-foreground mt-1">
                Adicione as informações do cliente para começar a registrar
                serviços
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Seção de Upload de Imagem */}
              <ClientImageUpload
                selectedImage={selectedImage}
                onImageUpload={handleImageUpload}
                onImageClear={clearImage}
                isLoading={isLoading}
              />

              {/* Seção de Informações Pessoais */}
              <ClientPersonalInfo
                formData={formData}
                onInputChange={handleInputChange}
                onAddressChange={handleAddressChange}
                onSubmit={handleSubmit}
                onCancel={handleCancel}
                isLoading={isLoading}
                errors={errors}
              />
            </div>

            {/* Próximos Passos */}
            <Card className="mt-6 bg-blue-500/10 border-blue-500/20">
              <CardContent className="pt-6">
                <div className="flex items-start space-x-3">
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-white text-xs font-bold">i</span>
                  </div>
                  <div>
                    <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-1">
                      Próximos Passos
                    </h4>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Após cadastrar o cliente, você poderá adicionar serviços
                      na aba "Adicionar Serviço". Lá você poderá selecionar este
                      cliente e registrar todos os serviços contratados.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </form>
        </div>
      </main>

      <PageFooter />
    </div>
  );
};

export default CadastroClientePage;
