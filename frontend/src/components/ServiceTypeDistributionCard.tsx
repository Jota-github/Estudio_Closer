import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Camera } from "lucide-react";
import { ServiceTypeDonutChart } from "./ServiceTypeDonutChart";

interface ServiceTypeDistributionCardProps {
  data: Array<{
    serviceType: string;
    count: number;
    revenue: number;
    percentage: number;
    color: string;
  }>;
}

export const ServiceTypeDistributionCard: React.FC<ServiceTypeDistributionCardProps> = ({ data }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Distribuição por Tipo de Serviço
        </CardTitle>
        <CardDescription>
          Gráfico proporcional da receita por tipo
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <ServiceTypeDonutChart data={data} />
      </CardContent>
    </Card>
  );
}; 