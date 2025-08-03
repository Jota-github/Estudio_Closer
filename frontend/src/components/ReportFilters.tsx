import React from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText } from "lucide-react";

interface PeriodOption {
  value: string;
  label: string;
}

interface ReportFiltersProps {
  periodFilter: string;
  setPeriodFilter: (value: string) => void;
  dateFrom: string;
  setDateFrom: (value: string) => void;
  dateTo: string;
  setDateTo: (value: string) => void;
  periodOptions: PeriodOption[];
  onGenerateReport: () => void;
}

export const ReportFilters: React.FC<ReportFiltersProps> = ({
  periodFilter,
  setPeriodFilter,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  periodOptions,
  onGenerateReport,
}) => {
  return (
    <div className="flex items-center justify-between mb-6">
      <Button onClick={onGenerateReport}>
        <FileText className="h-4 w-4 mr-2" />
        Gerar Relatório
      </Button>
      
      <div className="flex items-center gap-4">
        <Select value={periodFilter} onValueChange={setPeriodFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Período" />
          </SelectTrigger>
          <SelectContent>
            {periodOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {periodFilter === 'custom' && (
          <>
            <Input 
              type="date" 
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="w-[150px]"
            />
            <Input 
              type="date" 
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="w-[150px]"
            />
          </>
        )}
      </div>
    </div>
  );
}; 