import React from "react"
import { ServiceType } from "../types"
import { getServiceTypeLabel, formatCurrency } from "../utils/helpers"

type ServiceTypeData = {
  serviceType: string
  revenue: number
}

type MonthlyDistribution = {
  monthName: string
  serviceTypes: ServiceTypeData[]
}

type Props = {
  monthlyDistributionData: MonthlyDistribution[]
}

const getServiceTypeColor = (serviceType: string): string => {
  const colorMap: Record<string, string> = {
    [ServiceType.ENSAIO_FAMILIA]: 'rgba(59, 130, 246, 0.9)',
    [ServiceType.ENSAIO_GESTANTE]: 'rgba(236, 72, 153, 0.9)',
    [ServiceType.ENSAIO_INFANTIL]: 'rgba(245, 158, 11, 0.9)',
    [ServiceType.ENSAIO_FEMININO]: 'rgba(147, 51, 234, 0.9)',
    [ServiceType.CASAL]: 'rgba(239, 68, 68, 0.9)',
    [ServiceType.CASAMENTO]: 'rgba(34, 197, 94, 0.9)',
    [ServiceType.BOOK]: 'rgba(99, 102, 241, 0.9)',
    [ServiceType.NEWBORN]: 'rgba(249, 115, 22, 0.9)',
    [ServiceType.EVENTO]: 'rgba(20, 184, 166, 0.9)',
    [ServiceType.FORMATURA]: 'rgba(6, 182, 212, 0.9)',
    [ServiceType.ANIVERSARIO]: 'rgba(244, 63, 94, 0.9)',
    [ServiceType.DIA_DAS_MAES]: 'rgba(16, 185, 129, 0.9)',
    [ServiceType.SMASH_THE_CAKE]: 'rgba(245, 158, 11, 0.9)',
    [ServiceType.PARTO]: 'rgba(139, 92, 246, 0.9)',
    [ServiceType.ACOMPANHAMENTO]: 'rgba(107, 114, 128, 0.9)',
    [ServiceType.INSTITUCIONAL]: 'rgba(71, 85, 105, 0.9)',
    [ServiceType.MEMORIAS_POLAROID]: 'rgba(217, 70, 239, 0.9)'
  }
  return colorMap[serviceType] || 'rgba(156, 163, 175, 0.9)'
}

export const MonthlyRevenueDistributionChart: React.FC<Props> = ({
  monthlyDistributionData
}) => {
  if (!monthlyDistributionData || monthlyDistributionData.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-muted-foreground">
        <div className="text-center">
          <p>Nenhum dado disponível para o período selecionado</p>
        </div>
      </div>
    )
  }

  // Obter todos os tipos de serviço únicos para a legenda
  const allServiceTypes = Array.from(
    new Set(
      monthlyDistributionData.flatMap(month => 
        month.serviceTypes.map(service => service.serviceType)
      )
    )
  )

  return (
    <div className="space-y-6">
      {monthlyDistributionData.map((month, idx) => {
        const totalRevenue = month.serviceTypes.reduce(
          (acc, curr) => acc + curr.revenue,
          0
        )

        return (
          <div key={idx} className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-foreground font-medium">{month.monthName}</span>
              <span className="text-green-600 font-medium">
                {formatCurrency(totalRevenue)}
              </span>
            </div>

            <div className="flex h-6 w-full overflow-hidden rounded-lg shadow-sm ring-1 ring-border">
              {month.serviceTypes.map((service, i) => {
                const percentage = totalRevenue
                  ? (service.revenue / totalRevenue) * 100
                  : 0

                return (
                  <div
                    key={i}
                    className="h-full transition-all duration-300 flex-shrink-0"
                    style={{
                      width: `${percentage}%`,
                      backgroundColor: getServiceTypeColor(service.serviceType),
                      minWidth: service.revenue > 0 ? '4px' : '0px'
                    }}
                    title={`${getServiceTypeLabel(
                      service.serviceType as ServiceType
                    )}: ${formatCurrency(service.revenue)} (${percentage.toFixed(1)}%)`}
                  />
                )
              })}
            </div>
          </div>
        )
      })}

      {/* Legenda */}
      {allServiceTypes.length > 0 && (
        <div className="flex flex-wrap items-center gap-4 pt-4 border-t border-muted">
          {allServiceTypes.map((type) => (
            <div key={type} className="flex items-center gap-2 text-sm text-muted-foreground">
              <div
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: getServiceTypeColor(type) }}
              />
              {getServiceTypeLabel(type as ServiceType)}
            </div>
          ))}
        </div>
      )}
    </div>
  )
} 