import React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Mail, Phone, Edit } from "lucide-react";

interface ClientInfo {
  id: string;
  name: {
    firstName: string;
    lastName: string;
  };
  email: string;
  phone: string;
}

interface ClientInfoCardProps {
  client?: ClientInfo;
}

export const ClientInfoCard: React.FC<ClientInfoCardProps> = ({
  client,
}) => {
  if (!client) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Informações do Cliente
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Nenhum cliente associado a esta sessão.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Informações do Cliente
          </CardTitle>
          <Link href={`/clientes/${client.id}`}>
            <Button variant="outline" size="sm">
              <Edit className="h-4 w-4 mr-2" />
              Ver Detalhes
            </Button>
          </Link>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <h4 className="text-sm font-medium text-muted-foreground">Nome</h4>
          <p className="text-sm text-foreground font-medium">
            {client.name.firstName} {client.name.lastName}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Email</h4>
              <p className="text-sm text-foreground">{client.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Telefone</h4>
              <p className="text-sm text-foreground">{client.phone}</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              Clique em "Ver Detalhes" para mais informações do cliente
            </p>
            <Link href={`/clientes/${client.id}`}>
              <Button variant="link" size="sm" className="p-0">
                Ver perfil completo →
              </Button>
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}; 