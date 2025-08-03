import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { BarChart } from "lucide-react";
import { ServiceType } from "../types";
import { formatCurrency, getServiceTypeLabel } from "../utils/helpers";

interface MonthlyRevenueChartProps {
  revenueData: Array<{ monthName: string; revenue: number; count: number; month: number }>;
  monthlyDistributionData: Array<any>;
  serviceTypeData: Array<any>;
  getServiceTypeColor: (serviceType: ServiceType) => string;
}

interface RevenueBarProps {
  monthData: { monthName: string; revenue: number; count: number; month: number };
  monthlyDistributionData: Array<any>;
  serviceTypeData: Array<any>;
  getServiceTypeColor: (serviceType: ServiceType) => string;
}

const RevenueBar: React.FC<RevenueBarProps> = ({ 
  monthData, 
  monthlyDistributionData, 
  serviceTypeData, 
  getServiceTypeColor 
}) => {
  const calculateServiceDistribution = () => {
    let serviceTypesForMonth: Array<{
      type: ServiceType;
      revenue: number;
      color: string;
    }> = [];

    if (monthData.revenue > 0) {
      const monthDistribution = monthlyDistributionData.find(
        month => month.monthName === monthData.monthName || month.month === monthData.month
      );
      
      if (monthDistribution && monthDistribution.serviceTypes && monthDistribution.serviceTypes.length > 0) {
        // Usar dados reais do banco de dados
        serviceTypesForMonth = monthDistribution.serviceTypes
          .map((serviceType: any) => ({
            type: serviceType.serviceType as ServiceType,
            revenue: serviceType.revenue,
            color: getServiceTypeColor(serviceType.serviceType)
          }))
          .filter((service: { type: ServiceType; revenue: number; color: string }) => service.revenue > 0);
      } else {
        // Fallback: usar dados gerais de tipos de serviço
        const availableServices = serviceTypeData
          .filter((service) => service.revenue > 0)
          .sort((a, b) => b.revenue - a.revenue)
          .slice(0, 3);
      
        if (availableServices.length > 0) {
          const totalServiceRevenue = availableServices.reduce((sum, service) => sum + service.revenue, 0);
          serviceTypesForMonth = availableServices.map((service) => ({
            type: service.serviceType as ServiceType,
            revenue: (service.revenue / totalServiceRevenue) * monthData.revenue,
            color: getServiceTypeColor(service.serviceType)
          }));
        } else {
          serviceTypesForMonth = [{
            type: ServiceType.ENSAIO_FAMILIA as ServiceType,
            revenue: monthData.revenue,
            color: getServiceTypeColor(ServiceType.ENSAIO_FAMILIA)
          }];
        }
      }
    }
    
    return serviceTypesForMonth;
  };

  const services = calculateServiceDistribution();

  if (services.length === 0) {
    return <div className="bg-muted rounded-full h-4 border border-border"></div>;
  }
  
  return (
    <div className="flex bg-muted rounded-full h-4 overflow-hidden border border-border">
      {services.map((service, serviceIndex) => (
        <div 
          key={serviceIndex}
          className="h-4 transition-all duration-300 flex-shrink-0"
          style={{ 
            width: `${(service.revenue / monthData.revenue) * 100}%`,
            minWidth: service.revenue > 0 ? '8px' : '0px',
            backgroundColor: service.color,
            borderRight: serviceIndex < services.length - 1 ? '1px solid rgba(255,255,255,0.3)' : 'none'
          }}
          title={`${getServiceTypeLabel(service.type)}: ${formatCurrency(service.revenue)} (${((service.revenue / monthData.revenue) * 100).toFixed(1)}%)`}
        />
      ))}
    </div>
  );
};

const ServiceTypeLegend: React.FC<{ getServiceTypeColor: (serviceType: ServiceType) => string }> = ({ 
  getServiceTypeColor 
}) => {
  return (
    <div className="mb-4 p-3 bg-muted/50 rounded-lg">
      <div className="text-sm font-medium text-foreground mb-2">Legenda de Tipos de Serviço:</div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        {Object.values(ServiceType).map((serviceType) => (
          <div key={serviceType} className="flex items-center gap-2">
            <div 
              className="w-3 h-3 rounded-full" 
              style={{ backgroundColor: getServiceTypeColor(serviceType) }}
            ></div>
            <span>{getServiceTypeLabel(serviceType)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const MonthlyRevenueChart: React.FC<MonthlyRevenueChartProps> = (props) => {
  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart className="h-5 w-5" />
          Evolução da Receita
        </CardTitle>
        <CardDescription>
          Distribuição de receita por tipo de serviço por mês
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ServiceTypeLegend getServiceTypeColor={props.getServiceTypeColor} />
        
        <div className="space-y-4">
          {props.revenueData.map((item, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-foreground font-medium">{item.monthName}</span>
                <div className="flex gap-4">
                  <span className="text-green-600">{formatCurrency(item.revenue)}</span>
                  <span className="text-blue-600">{item.count} sessões</span>
                </div>
              </div>
              <RevenueBar 
                monthData={item} 
                monthlyDistributionData={props.monthlyDistributionData}
                serviceTypeData={props.serviceTypeData}
                getServiceTypeColor={props.getServiceTypeColor}
              />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}; 