import React from 'react';
import Link from 'next/link';
import { Button } from "./ui/button"
import { ScrollHeader } from "./scroll-header"
import { PageFooter } from "./PageFooter"

interface SystemHeaderProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  showLogo?: boolean;
}

export const SystemHeader: React.FC<SystemHeaderProps> = ({ 
  children, 
  title = "Sistema de Gerenciamento",
  subtitle = "Estudio Closer - Controle de Clientes e Serviços",
  showLogo = true
}) => {
  return (
    <div className="flex min-h-screen flex-col bg-page-moderno dark:bg-page-moderno">
      <ScrollHeader />
      <main className="flex-1">
        {/* Header Section - Design Limpo e Profissional */}
        <section className="modern-header dark:modern-header py-8">
          <div className="container px-4 md:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                {showLogo && (
                  <img src="/images/logo-closer.png" alt="Estudio Closer" width={80} height={80} />
                )}
                <div>
                  <h1 className="header-title dark:header-title">{title}</h1>
                  <p className="header-subtitle dark:header-subtitle">{subtitle}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Conteúdo da página */}
        <section className="py-8">
          <div className="container px-4 md:px-6">
            {children}
          </div>
        </section>
      </main>
      <PageFooter />
    </div>
  );
}; 