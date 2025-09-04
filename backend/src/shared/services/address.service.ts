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

      // Primeira tentativa: ViaCEP
      try {
        const response = await axios.get(
          `https://viacep.com.br/ws/${cleanZipCode}/json/`,
          {
            timeout: 5000, // 5 segundos
            headers: {
              'User-Agent': 'Closer-App/1.0'
            }
          }
        );

        if (!response.data.erro) {
          return {
            street: response.data.logradouro || '',
            city: response.data.localidade || '',
            state: response.data.uf || '',
            district: response.data.bairro || '',
          };
        }
      } catch (viaCepError) {
        console.warn('ViaCEP indisponível, tentando API alternativa...');
      }

      // Segunda tentativa: API WS de CEP (alternativa)
      try {
        const response = await axios.get(
          `https://ws.apicep.com/cep/${cleanZipCode}.json`,
          {
            timeout: 5000,
            headers: {
              'User-Agent': 'Closer-App/1.0'
            }
          }
        );

        if (response.data.status === 200) {
          return {
            street: response.data.address || '',
            city: response.data.city || '',
            state: response.data.state || '',
            district: response.data.district || '',
          };
        }
      } catch (apiCepError) {
        console.warn('API CEP alternativa também indisponível...');
      }

      // Terceira tentativa: CEP.la
      try {
        const response = await axios.get(
          `https://cep.la/${cleanZipCode}`,
          {
            timeout: 5000,
            headers: {
              'User-Agent': 'Closer-App/1.0',
              'Accept': 'application/json'
            }
          }
        );

        if (response.data && response.data.logradouro) {
          return {
            street: response.data.logradouro || '',
            city: response.data.cidade || '',
            state: response.data.uf || '',
            district: response.data.bairro || '',
          };
        }
      } catch (ceplaError) {
        console.warn('CEP.la também indisponível...');
      }

      return null;
    } catch (error) {
      console.error('Erro geral ao buscar CEP:', error.message);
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
