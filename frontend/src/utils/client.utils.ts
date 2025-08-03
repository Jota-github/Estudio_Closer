/**
 * Interface para dados do formulário de cliente
 */
export interface ClientFormData {
  nomeCliente: string;
  email: string;
  celular: string;
  instagram: string;
  endereco: string;
  cidade: string;
  estado: string;
  cep: string;
  observacoes: string;
}

/**
 * Resultado da validação
 */
export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Valida email usando regex
 * @param email - Email a ser validado
 * @returns true se o email for válido
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Valida celular brasileiro (formato básico)
 * @param phone - Número de telefone
 * @returns true se o telefone for válido
 */
export const isValidPhone = (phone: string): boolean => {
  // Remove todos os caracteres não numéricos
  const cleanPhone = phone.replace(/\D/g, '');
  // Verifica se tem 10 ou 11 dígitos (celular brasileiro)
  return cleanPhone.length >= 10 && cleanPhone.length <= 11;
};

/**
 * Valida CEP brasileiro
 * @param cep - CEP a ser validado
 * @returns true se o CEP for válido
 */
export const isValidCEP = (cep: string): boolean => {
  const cleanCEP = cep.replace(/\D/g, '');
  return cleanCEP.length === 8;
};

/**
 * Valida todos os campos obrigatórios do formulário de cliente
 * @param formData - Dados do formulário
 * @returns Resultado da validação com lista de erros
 */
export const validateClientForm = (formData: ClientFormData): ValidationResult => {
  const errors: string[] = [];

  // Validações obrigatórias
  if (!formData.nomeCliente.trim()) {
    errors.push('Nome do cliente é obrigatório');
  }

  if (!formData.email.trim()) {
    errors.push('Email é obrigatório');
  } else if (!isValidEmail(formData.email)) {
    errors.push('Email deve ter um formato válido');
  }

  if (!formData.celular.trim()) {
    errors.push('Celular é obrigatório');
  } else if (!isValidPhone(formData.celular)) {
    errors.push('Celular deve ter um formato válido (10 ou 11 dígitos)');
  }

  // Validações opcionais (apenas se preenchidas)
  if (formData.cep && !isValidCEP(formData.cep)) {
    errors.push('CEP deve ter 8 dígitos');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};

/**
 * Formata dados do formulário para envio à API
 * @param formData - Dados do formulário
 * @param photoUrl - URL da foto (opcional)
 * @returns Dados formatados para a API
 */
export const formatClientDataForAPI = (formData: ClientFormData, photoUrl?: string | null) => {
  const nameParts = formData.nomeCliente.trim().split(' ');
  const firstName = nameParts[0];
  const lastName = nameParts.slice(1).join(' ') || firstName;

  return {
    firstName,
    lastName,
    email: formData.email.trim(),
    phone: formData.celular.trim(),
    instagram: formData.instagram.trim() || null,
    photoUrl: photoUrl || null,
    street: formData.endereco.trim() || 'Não informado',
    city: formData.cidade.trim() || 'Não informado',
    state: formData.estado.trim() || 'Não informado',
    zipCode: formData.cep.trim() || '00000-000'
  };
};

/**
 * Retorna um estado inicial vazio para o formulário
 * @returns Estado inicial do formulário
 */
export const getInitialClientFormData = (): ClientFormData => ({
  nomeCliente: "",
  email: "",
  celular: "",
  instagram: "",
  endereco: "",
  cidade: "",
  estado: "",
  cep: "",
  observacoes: "",
});

/**
 * Limpa todos os campos do formulário
 * @returns Formulário limpo
 */
export const resetClientForm = (): ClientFormData => getInitialClientFormData(); 