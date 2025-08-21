import React from "react";
import { Section } from "./Section";
import { QuickActionsList } from "./QuickActionsList";
import { LucideIcon } from "lucide-react";

interface QuickActionItem {
  href: string;
  icon: LucideIcon;
  title: string;
  description: string;
}

interface QuickActionsSectionProps {
  actions: QuickActionItem[];
  title?: string;
  description?: string;
  className?: string;
}

export const QuickActionsSection: React.FC<QuickActionsSectionProps> = ({
  actions,
  title = "Ações Rápidas",
  description = "Acesse as funcionalidades principais do sistema",
  className,
}) => {
  return (
    <Section title={title} description={description} className={className}>
      <QuickActionsList actions={actions} />
    </Section>
  );
};
