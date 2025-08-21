import React from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { AlertTriangle, CheckCircle, LucideIcon } from "lucide-react";
import { Button } from "./ui/button";

type AlertVariant = "default" | "destructive" | "success";

interface ErrorAlertProps {
  message: React.ReactNode;
  onClose?: () => void;
  closeLabel?: string;
  variant?: AlertVariant;
  icon?: LucideIcon;
  className?: string;
}

const getDefaultIcon = (variant?: AlertVariant): LucideIcon => {
  if (variant === "success") return CheckCircle;
  if (variant === "destructive") return AlertTriangle;
  return AlertTriangle;
};

export const ErrorAlert: React.FC<ErrorAlertProps> = ({
  message,
  onClose,
  closeLabel = "Fechar",
  variant = "destructive",
  icon,
  className,
}) => {
  const Icon = icon || getDefaultIcon(variant);

  const additionalClasses =
    variant === "success" ? "mb-6 border-green-500/20 bg-green-500/10" : "mb-6";

  const iconColorClass = variant === "success" ? "text-green-600" : undefined;

  return (
    <Alert
      variant={variant === "success" ? "default" : variant}
      className={`${additionalClasses} ${className || ""}`}
    >
      <Icon className={`h-4 w-4 ${iconColorClass || ""}`} />
      <AlertDescription
        className={
          variant === "success"
            ? "text-green-800 dark:text-green-200"
            : undefined
        }
      >
        {message}
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose} className="ml-2">
            {closeLabel}
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};
