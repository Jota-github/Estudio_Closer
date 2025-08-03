import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from "recharts";
import { ServiceType } from "../types";
import { getServiceTypeLabel, formatCurrency } from "../utils/helpers";

interface ServiceDonutChartProps {
  data: Array<{
    serviceType: string;
    revenue: number;
    percentage: number;
    color: string;
  }>;
}

export const ServiceTypeDonutChart: React.FC<ServiceDonutChartProps> = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={600}>
      <PieChart>
        <Pie
          data={data}
          dataKey="revenue"
          nameKey="serviceType"
          cx="50%"
          cy="50%"
          innerRadius={120}
          outerRadius={220}
          paddingAngle={3}
          label={({ name, percent }: { name: string; percent: number }) => `${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry: any, index: number) => (
            <Cell key={`cell-${index}`} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip 
          formatter={(value: any, name: string) => [
            formatCurrency(value), 
            getServiceTypeLabel(name as ServiceType)
          ]} 
        />
        <Legend
          layout="horizontal"
          align="center"
          verticalAlign="bottom"
          formatter={(value: string) => getServiceTypeLabel(value as ServiceType)}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}; 