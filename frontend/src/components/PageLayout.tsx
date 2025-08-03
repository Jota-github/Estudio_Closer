import React from 'react';
import Head from 'next/head';
import { ScrollHeader } from '@/components/scroll-header';
import { PageFooter } from '@/components/PageFooter';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/router';

interface PageLayoutProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  pageTitle?: string;
  pageSubtitle?: string;
  showBackButton?: boolean;
  backUrl?: string;
  actions?: React.ReactNode;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  title,
  description,
  pageTitle,
  pageSubtitle,
  showBackButton = false,
  backUrl,
  actions,
}) => {
  const router = useRouter();

  const handleBackClick = () => {
    if (backUrl) {
      router.push(backUrl);
    } else {
      router.back();
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <Head>
        <title>{title} - Closer</title>
        {description && <meta name="description" content={description} />}
      </Head>
      
      <ScrollHeader />
      
      <main className="flex-1">
        <div className="container py-6">
          {/* Page Header */}
          {(pageTitle || showBackButton || actions) && (
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                {showBackButton && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={handleBackClick}
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar
                  </Button>
                )}
                {pageTitle && (
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
                    {pageSubtitle && (
                      <p className="text-muted-foreground mt-1">{pageSubtitle}</p>
                    )}
                  </div>
                )}
              </div>
              {actions && (
                <div className="flex items-center gap-2">
                  {actions}
                </div>
              )}
            </div>
          )}
          
          {/* Page Content */}
          {children}
        </div>
      </main>
      
      <PageFooter />
    </div>
  );
}; 