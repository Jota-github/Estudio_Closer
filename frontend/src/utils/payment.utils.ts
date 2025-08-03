/**
 * Calcula os valores das parcelas com base no total, número de parcelas e taxa de juros.
 * Juros são aplicados a partir da 3ª parcela.
 * @param total - O valor total a ser parcelado.
 * @param installmentsNum - O número de parcelas.
 * @param interestRate - A taxa de juros mensal (ex: 2.5 para 2.5%).
 * @returns Um array com o valor de cada parcela.
 */
export const calculateInstallmentValues = (
  total: number, 
  installmentsNum: number, 
  interestRate: number
): number[] => {
  if (total <= 0 || installmentsNum <= 0) {
    return [];
  }
  
  // Sem juros para 1 ou 2 parcelas
  if (installmentsNum <= 2) {
    const value = total / installmentsNum;
    return Array(installmentsNum).fill(value);
  }
  
  // Com juros compostos a partir da 3ª parcela
  const interestDecimal = interestRate / 100;
  const installmentValues: number[] = [];
  
  // As duas primeiras parcelas não têm juros
  const baseValue = total / installmentsNum; 
  installmentValues.push(baseValue, baseValue);

  // Parcelas subsequentes com juros sobre o valor base
  for (let i = 2; i < installmentsNum; i++) {
    // Juros são calculados sobre o valor base da parcela, mês a mês
    const monthsWithInterest = i - 1; // Juros do mês anterior
    const valueWithInterest = baseValue * Math.pow(1 + interestDecimal, monthsWithInterest);
    installmentValues.push(valueWithInterest);
  }

  return installmentValues;
};

/**
 * Calcula o total com juros de todas as parcelas
 * @param installmentValues - Array com os valores das parcelas
 * @returns O total com juros
 */
export const calculateTotalWithInterest = (installmentValues: number[]): number => {
  return installmentValues.reduce((sum, value) => sum + value, 0);
};

/**
 * Formata data de forma consistente para evitar erros de hidratação
 * @param dateString - String da data no formato YYYY-MM-DD
 * @returns Data formatada em pt-BR
 */
export const formatDate = (dateString: string): string => {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('pt-BR');
};

/**
 * Calcula a data de vencimento adicionando meses à data do serviço
 * @param serviceDate - Data do serviço no formato YYYY-MM-DD
 * @param monthsToAdd - Número de meses para adicionar
 * @returns Data de vencimento formatada em pt-BR
 */
export const calculateDueDate = (serviceDate: string, monthsToAdd: number): string => {
  const date = new Date(serviceDate + 'T00:00:00');
  date.setMonth(date.getMonth() + monthsToAdd);
  return date.toLocaleDateString('pt-BR');
};

/**
 * Calcula o total do serviço subtraindo o desconto do valor
 * @param valor - Valor do serviço
 * @param desconto - Desconto a ser aplicado
 * @returns Total calculado
 */
export const calculateServiceTotal = (valor: string, desconto: string): number => {
  const valorNum = parseFloat(valor) || 0;
  const descontoNum = parseFloat(desconto) || 0;
  return valorNum - descontoNum;
}; 