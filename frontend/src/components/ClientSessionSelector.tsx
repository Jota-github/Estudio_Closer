import React from 'react';
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Camera } from "lucide-react";
import { Client, Session } from "@/types";

interface ClientSessionSelectorProps {
  formData: {
    clientId: string;
    sessionId: string;
  };
  clients: Client[];
  filteredSessions: Session[];
  onInputChange: (name: string, value: string) => void;
}

const getClientName = (client: Client) => {
  return client.name ? `${client.name.firstName} ${client.name.lastName}` : 'Cliente sem nome';
};

const getSessionLabel = (session: Session) => {
  return `${session.serviceType} - ${session.createdAt ? new Date(session.createdAt).toLocaleDateString('pt-BR') : 'Sem data'}`;
};

export const ClientSessionSelector: React.FC<ClientSessionSelectorProps> = ({
  formData,
  clients,
  filteredSessions,
  onInputChange,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Cliente */}
      <div className="space-y-2">
        <Label htmlFor="clientId" className="text-sm font-medium text-foreground flex items-center gap-2">
          <User className="h-4 w-4" />
          Cliente *
        </Label>
        <Select value={formData.clientId} onValueChange={(value) => onInputChange('clientId', value)}>
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder="Selecione um cliente" />
          </SelectTrigger>
          <SelectContent>
            {clients.map((client) => (
              <SelectItem key={client.id} value={client.id}>
                {getClientName(client)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Sessão */}
      <div className="space-y-2">
        <Label htmlFor="sessionId" className="text-sm font-medium text-foreground flex items-center gap-2">
          <Camera className="h-4 w-4" />
          Sessão (Opcional)
        </Label>
        <Select 
          value={formData.sessionId} 
          onValueChange={(value) => onInputChange('sessionId', value)}
          disabled={!formData.clientId}
        >
          <SelectTrigger className="bg-background border-border">
            <SelectValue placeholder={formData.clientId ? "Selecione uma sessão" : "Primeiro selecione um cliente"} />
          </SelectTrigger>
          <SelectContent>
            {filteredSessions.map((session) => (
              <SelectItem key={session.id} value={session.id}>
                {getSessionLabel(session)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}; 