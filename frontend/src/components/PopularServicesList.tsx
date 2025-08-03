import React, { useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Camera } from "lucide-react";
import { ServiceType } from "../types";
import { formatCurrency, getServiceTypeLabel } from "../utils/helpers";

interface PopularServicesListProps {
  serviceTypeData: Array<{ serviceType: ServiceType; count: number; revenue: number; }>;
  getServiceTypeColor: (serviceType: ServiceType) => string;
}

export const PopularServicesList: React.FC<PopularServicesListProps> = ({ 
  serviceTypeData, 
  getServiceTypeColor 
}) => {
  // Usamos useMemo para evitar re-ordenar a lista a cada renderização
  const sortedServices = useMemo(() => {
    return [...serviceTypeData].sort((a, b) => b.count - a.count);
  }, [serviceTypeData]);

  const maxCount = useMemo(() => {
    return Math.max(...sortedServices.map(s => s.count), 0);
  }, [sortedServices]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Serviços Mais Contratados
        </CardTitle>
        <CardDescription>
          Ranking por quantidade e receita
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {sortedServices.map((service, index) => (
            <div key={index} className="space-y-2">
              <div className="flex justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded-full" 
                    style={{ backgroundColor: getServiceTypeColor(service.serviceType) }}
                  ></div>
                  <span className="text-foreground font-medium">
                    {getServiceTypeLabel(service.serviceType)}
                  </span>
                </div>
                <div className="flex gap-4">
                  <span className="text-green-600">{formatCurrency(service.revenue)}</span>
                  <span className="text-blue-600">{service.count} sessões</span>
                </div>
              </div>
              <div className="bg-muted rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${maxCount > 0 ? (service.count / maxCount) * 100 : 0}%`,
                    backgroundColor: getServiceTypeColor(service.serviceType)
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}; 