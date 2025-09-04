/**
 * Calcula os valores das parcelas com base no total e número de parcelas.
 * Todas as parcelas têm o mesmo valor.
 * @param total - O valor total a ser parcelado.
 * @param installmentsNum - O número de parcelas.
 * @returns Um array com o valor de cada parcela.
 */
export const calculateInstallmentValues = (
  total: number,
  installmentsNum: number
): number[] => {
  if (total <= 0 || installmentsNum <= 0) {
    return [];
  }

  const value = total / installmentsNum;
  return Array(installmentsNum).fill(value);
};

/**
 * Calcula o total de todas as parcelas
 * @param installmentValues - Array com os valores das parcelas
 * @returns O total
 */
export const calculateTotal = (installmentValues: number[]): number => {
  return installmentValues.reduce((sum, value) => sum + value, 0);
};

/**
 * Formata data de forma consistente para evitar erros de hidratação
 * @param dateString - String da data no formato YYYY-MM-DD
 * @returns Data formatada em pt-BR
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString + "T00:00:00");
  return date.toLocaleDateString("pt-BR");
};

/**
 * Calcula a data de vencimento adicionando meses à data do serviço
 * @param serviceDate - Data do serviço no formato YYYY-MM-DD
 * @param monthsToAdd - Número de meses para adicionar
 * @returns Data de vencimento formatada em pt-BR
 */
export const calculateDueDate = (
  serviceDate: string,
  monthsToAdd: number
): string => {
  const date = new Date(serviceDate + "T00:00:00");
  date.setMonth(date.getMonth() + monthsToAdd);
  return date.toLocaleDateString("pt-BR");
};

/**
 * Calcula o total do serviço subtraindo o desconto do valor
 * @param valor - Valor do serviço
 * @param desconto - Desconto a ser aplicado
 * @returns Total calculado
 */
export const calculateServiceTotal = (
  valor: string,
  desconto: string
): number => {
  const valorNum = parseFloat(valor) || 0;
  const descontoNum = parseFloat(desconto) || 0;
  return valorNum - descontoNum;
};
