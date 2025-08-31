import { useState, useEffect } from "react";
import { ApiService } from "@/services/api";

interface AddressData {
  street: string;
  city: string;
  state: string;
  district?: string;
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
        setAddressData(response.data);
      } else {
        setError(response.message || "CEP não encontrado");
        setAddressData(null);
      }
    } catch (err) {
      setError("Erro ao buscar CEP");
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
