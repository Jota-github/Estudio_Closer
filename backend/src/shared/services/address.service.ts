import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface AddressData {
  street: string;
  city: string;
  state: string;
  district?: string;
}

@Injectable()
export class AddressService {
  async getAddressByZipCode(zipCode: string): Promise<AddressData | null> {
    try {
      // Remove caracteres especiais do CEP
      const cleanZipCode = zipCode.replace(/\D/g, '');

      if (cleanZipCode.length !== 8) {
        throw new Error('CEP deve ter 8 dígitos');
      }

      // Consulta à API do ViaCEP
      const response = await axios.get(
        `https://viacep.com.br/ws/${cleanZipCode}/json/`,
      );

      if (response.data.erro) {
        return null;
      }

      return {
        street: response.data.logradouro || '',
        city: response.data.localidade || '',
        state: response.data.uf || '',
        district: response.data.bairro || '',
      };
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      return null;
    }
  }

  validateZipCode(zipCode: string): boolean {
    const cleanZipCode = zipCode.replace(/\D/g, '');
    return cleanZipCode.length === 8;
  }

  formatZipCode(zipCode: string): string {
    const cleanZipCode = zipCode.replace(/\D/g, '');
    if (cleanZipCode.length === 8) {
      return `${cleanZipCode.substring(0, 5)}-${cleanZipCode.substring(5)}`;
    }
    return zipCode;
  }
}
