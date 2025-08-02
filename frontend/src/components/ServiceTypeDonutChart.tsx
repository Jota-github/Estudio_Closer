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
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          dataKey="revenue"
          nameKey="serviceType"
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          paddingAngle={3}
          label={({ name, percent }) => `${(percent * 100).toFixed(0)}%`}
        >
          {data.map((entry, index) => (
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