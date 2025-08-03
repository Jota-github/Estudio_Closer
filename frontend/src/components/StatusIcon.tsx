import React from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

interface StatusIconProps {
  status: 'paid' | 'pending' | 'overdue' | 'no_payment' | 'other' | string;
  className?: string;
}

export const StatusIcon: React.FC<StatusIconProps> = ({ 
  status, 
  className = "h-5 w-5" 
}) => {
  switch (status) {
    case 'paid':
      return <CheckCircle className={`${className} text-green-500`} />;
    case 'pending':
      return <AlertTriangle className={`${className} text-yellow-500`} />;
    case 'overdue':
      return <AlertTriangle className={`${className} text-red-500`} />;
    case 'no_payment':
      return <AlertTriangle className={`${className} text-gray-400`} />;
    default:
      return <AlertTriangle className={`${className} text-gray-500`} />;
  }
}; 