import { useState, useEffect } from "react";
import { ApiService } from "@/services/api";

interface AddressData {
  street: string;
  city: string;
  state: string;
  district?: string;
  zipCode?: string; // Add zipCode to track which CEP was fetched
}

interface UseAddressReturn {
  addressData: AddressData | null;
  loading: boolean;
  error: string | null;
  fetchAddress: (zipCode: string) => Promise<void>;
  formatZipCode: (zipCode: string) => string;
  isValidZipCode: (zipCode: string) => boolean;
}

export const useAddress = (): UseAddressReturn => {
  const [addressData, setAddressData] = useState<AddressData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatZipCode = (zipCode: string): string => {
    const cleanZipCode = zipCode.replace(/\D/g, "");
    if (cleanZipCode.length <= 5) {
      return cleanZipCode;
    }
    return `${cleanZipCode.substring(0, 5)}-${cleanZipCode.substring(5, 8)}`;
  };

  const isValidZipCode = (zipCode: string): boolean => {
    const cleanZipCode = zipCode.replace(/\D/g, "");
    return cleanZipCode.length === 8;
  };

  const fetchAddress = async (zipCode: string) => {
    if (!isValidZipCode(zipCode)) {
      setError("CEP deve ter 8 dígitos");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await ApiService.getAddressByZipCode(zipCode);

      if (response.success) {
        // Include the zipCode in the response data
        setAddressData({
          ...response.data,
          zipCode: zipCode.replace(/\D/g, ""),
        });
      } else {
        setError(response.message || "CEP não encontrado");
        setAddressData(null);
      }
    } catch (err: any) {
      console.error("Erro na busca de CEP:", err);

      // Better error handling using error codes and messages
      if (err.message?.includes("TIMEOUT") || err.code === "ECONNABORTED") {
        setError("Timeout na busca do CEP. Tente novamente.");
      } else if (
        err.message?.includes("NOT_FOUND") ||
        err.response?.status === 404
      ) {
        setError("CEP não encontrado.");
      } else if (
        err.message?.includes("NETWORK_ERROR") ||
        err.code === "ERR_NETWORK"
      ) {
        setError("Erro de rede. Verifique sua conexão.");
      } else {
        setError("CEP não encontrado ou serviço indisponível");
      }
      setAddressData(null);
    } finally {
      setLoading(false);
    }
  };

  return {
    addressData,
    loading,
    error,
    fetchAddress,
    formatZipCode,
    isValidZipCode,
  };
};
