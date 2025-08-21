import React from "react";
import Link from "next/link";
import { LucideIcon } from "lucide-react";

interface QuickAction {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

interface QuickActionsListProps {
  actions: QuickAction[];
}

export const QuickActionsList: React.FC<QuickActionsListProps> = ({
  actions,
}) => {
  return (
    <div className="space-y-3">
      {actions.map((action, index) => {
        const IconComponent = action.icon;
        return (
          <Link key={index} href={action.href} className="block group">
            <div
              className={`
              flex items-center gap-4 p-4 rounded-xl transition-all duration-300
              border border-gray-100 hover:border-gray-200 dark:border-gray-600 dark:hover:border-gray-500
              hover:shadow-md hover:transform hover:-translate-y-1
              bg-white hover:bg-gray-50 dark:bg-gray-800 dark:hover:bg-gray-700
            `}
            >
              {/* Ícone com círculo de fundo */}
              <div
                className={`
                flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
                transition-all duration-300 shadow-sm
                bg-gray-100 text-gray-600 group-hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:group-hover:bg-gray-600
              `}
              >
                <IconComponent className="w-6 h-6" strokeWidth={2.5} />
              </div>

              {/* Conteúdo textual */}
              <div className="flex-1 min-w-0">
                <h3
                  className={`
                  font-semibold text-lg transition-colors duration-300
                  text-gray-700 group-hover:text-gray-900 dark:text-white dark:group-hover:text-gray-100
                `}
                >
                  {action.title}
                </h3>
                <p
                  className={`
                  text-sm mt-1 transition-colors duration-300
                  text-gray-500 group-hover:text-gray-600 dark:text-gray-300 dark:group-hover:text-gray-200
                `}
                >
                  {action.description}
                </p>
              </div>

              {/* Seta indicativa */}
              <div
                className={`
                flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center
                transition-all duration-300
                bg-indigo-50 text-indigo-500 group-hover:bg-indigo-100 dark:bg-indigo-900/30 dark:text-indigo-400 dark:group-hover:bg-indigo-900/50
              `}
              >
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
};
