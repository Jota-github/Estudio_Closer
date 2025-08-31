import { useState, useCallback } from "react";
import { useRouter } from "next/router";
import { ApiService } from "@/services/api";
import {
  ClientFormData,
  getInitialClientFormData,
  validateClientForm,
  formatClientDataForAPI,
  resetClientForm,
} from "@/utils/client.utils";
import { processImageUpload } from "@/utils/image.utils";

export const useClientForm = () => {
  const router = useRouter();
  const [formData, setFormData] = useState<ClientFormData>(
    getInitialClientFormData()
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));

      // Limpar erros quando o usuário começar a digitar
      if (errors.length > 0) {
        setErrors([]);
      }
    },
    [errors.length]
  );

  const handleAddressChange = useCallback((field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }, []);

  const handleImageUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      try {
        const result = await processImageUpload(file, {
          maxWidth: 400,
          maxHeight: 400,
          quality: 0.8,
          maxSizeInMB: 5,
        });

        if (result.success && result.data) {
          setSelectedImage(result.data);
        } else {
          alert(result.error || "Erro ao processar a imagem");
        }
      } catch (error) {
        console.error("Erro no upload da imagem:", error);
        alert("Erro inesperado ao processar a imagem");
      }
    },
    []
  );

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      // Validar formulário
      const validation = validateClientForm(formData);
      if (!validation.isValid) {
        setErrors(validation.errors);
        alert(validation.errors.join("\n"));
        return;
      }

      setIsLoading(true);
      setErrors([]);

      try {
        // Formatar dados para API
        const clientData = formatClientDataForAPI(formData, selectedImage);

        // Salvar no banco de dados via API
        const response = await ApiService.createClient(clientData);

        alert("Cliente cadastrado com sucesso!");

        // Reset do formulário
        setFormData(resetClientForm());
        setSelectedImage(null);

        // Redirecionar para a lista de clientes
        router.push("/clientes");
      } catch (error) {
        console.error("Erro ao cadastrar cliente:", error);
        alert("Erro ao cadastrar cliente. Tente novamente.");
      } finally {
        setIsLoading(false);
      }
    },
    [formData, selectedImage, router]
  );

  const handleCancel = useCallback(() => {
    const hasChanges =
      Object.values(formData).some((value) => value.trim() !== "") ||
      selectedImage;

    if (hasChanges) {
      if (
        window.confirm(
          "Deseja cancelar o cadastro? Todos os dados serão perdidos."
        )
      ) {
        router.back();
      }
    } else {
      router.back();
    }
  }, [formData, selectedImage, router]);

  const clearImage = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const hasFormChanges = useCallback(() => {
    return (
      Object.values(formData).some((value) => value.trim() !== "") ||
      selectedImage !== null
    );
  }, [formData, selectedImage]);

  return {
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
    hasFormChanges,
  };
};
