import React from 'react';
import Link from 'next/link';
import { LucideIcon } from 'lucide-react';

interface QuickAction {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
  isPrimary?: boolean;
}

interface QuickActionsListProps {
  actions: QuickAction[];
}

export const QuickActionsList: React.FC<QuickActionsListProps> = ({ actions }) => {
  return (
    <div className="space-y-3">
      {actions.map((action, index) => {
        const IconComponent = action.icon;
        return (
          <Link 
            key={index} 
            href={action.href} 
            className="block group"
          >
            <div className={`
              flex items-center gap-4 p-4 rounded-xl transition-all duration-300
              border border-gray-100 hover:border-gray-200 dark:border-gray-600 dark:hover:border-gray-500
              hover:shadow-md hover:transform hover:-translate-y-1
              ${action.isPrimary 
                ? 'bg-gradient-to-r from-yellow-50 to-orange-50 hover:from-yellow-100 hover:to-orange-100 dark:from-gray-700 dark:to-gray-700 dark:hover:from-gray-600 dark:hover:to-gray-600' 
                : 'bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700'
              }
            `}>
              {/* Ícone com círculo de fundo */}
              <div className={`
                flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
                transition-all duration-300 shadow-sm
                ${action.isPrimary 
                  ? 'bg-yellow-500 text-black group-hover:bg-yellow-600 dark:bg-yellow-500 dark:text-black dark:group-hover:bg-yellow-400' 
                  : 'bg-gray-400 text-black group-hover:bg-gray-500 dark:bg-gray-400 dark:text-black dark:group-hover:bg-gray-300'
                }
              `}>
                <IconComponent className="w-6 h-6 font-bold" />
              </div>
              
              {/* Conteúdo textual */}
              <div className="flex-1 min-w-0">
                <h3 className={`
                  font-semibold text-lg transition-colors duration-300
                  ${action.isPrimary 
                    ? 'text-gray-900 group-hover:text-gray-800 dark:text-gray-100 dark:group-hover:text-white' 
                    : 'text-gray-700 group-hover:text-gray-900 dark:text-gray-200 dark:group-hover:text-gray-100'
                  }
                `}>
                  {action.title}
                </h3>
                <p className={`
                  text-sm mt-1 transition-colors duration-300
                  ${action.isPrimary 
                    ? 'text-gray-600 group-hover:text-gray-700 dark:text-gray-300 dark:group-hover:text-gray-200' 
                    : 'text-gray-500 group-hover:text-gray-600 dark:text-gray-400 dark:group-hover:text-gray-300'
                  }
                `}>
                  {action.description}
                </p>
              </div>
              
              {/* Seta indicativa */}
              <div className={`
                flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                transition-all duration-300
                ${action.isPrimary 
                  ? 'bg-yellow-100 text-yellow-600 group-hover:bg-yellow-200 dark:bg-yellow-500 dark:text-black dark:group-hover:bg-yellow-400' 
                  : 'bg-gray-300 text-gray-800 group-hover:bg-gray-400 dark:bg-gray-300 dark:text-gray-800 dark:group-hover:bg-gray-200'
                }
              `}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}; 