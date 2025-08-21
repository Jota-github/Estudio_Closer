import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { LucideIcon, Plus, TrendingUp } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  iconColor?: string;
  valueColor?: string;
  isEmpty?: boolean;
  emptyAction?: {
    label: string;
    onClick: () => void;
    icon?: LucideIcon;
  };
  emptyMessage?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({
  title,
  value,
  description,
  icon: Icon,
  iconColor = "text-muted-foreground",
  valueColor = "text-foreground",
  isEmpty = false,
  emptyAction,
  emptyMessage,
}) => {
  const isZeroValue = value === 0 || value === "0" || value === "R$ 0,00";
  const shouldShowEmptyState = isEmpty || isZeroValue;

  return (
    <Card className="transition-all duration-200 hover:shadow-md">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        {Icon && (
          <Icon
            className={`h-4 w-4 ${
              shouldShowEmptyState ? "text-orange-500" : iconColor
            }`}
            strokeWidth={2.5}
          />
        )}
      </CardHeader>
      <CardContent>
        {shouldShowEmptyState && emptyAction ? (
          <div className="space-y-3">
            <div className="text-lg font-semibold text-muted-foreground">
              {emptyMessage || "Nenhum dado disponível"}
            </div>
            <Button
              onClick={emptyAction.onClick}
              size="sm"
              className="btn-closer-primary"
            >
              {emptyAction.icon && (
                <emptyAction.icon className="h-3 w-3 mr-1" />
              )}
              {emptyAction.label}
            </Button>
          </div>
        ) : (
          <>
            <div className={`text-3xl font-bold ${valueColor} leading-tight`}>
              {value}
            </div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">
                {description}
              </p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};
