import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Camera, Edit, Package } from "lucide-react";
import { Session } from "@/types";
import { 
  formatDate, 
  getSessionStatusLabel,
  getSessionStatusColor,
  getPhotoDeliveryStatusLabel,
  getPhotoDeliveryStatusColor,
  getServiceTypeLabel
} from "@/utils/helpers";

interface SessionInfoCardProps {
  session: Session;
  onEdit: () => void;
}

export const SessionInfoCard: React.FC<SessionInfoCardProps> = ({
  session,
  onEdit,
}) => {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5" />
            Informações da Sessão
          </CardTitle>
          <Button variant="outline" size="sm" onClick={onEdit}>
            <Edit className="h-4 w-4 mr-2" />
            Editar
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Tipo de Serviço</h4>
              <p className="text-sm text-foreground">{getServiceTypeLabel(session.serviceType)}</p>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Status da Sessão</h4>
              <Badge variant="secondary" className={getSessionStatusColor(session.status)}>
                {getSessionStatusLabel(session.status)}
              </Badge>
            </div>
            
            <div>
              <h4 className="text-sm font-medium text-muted-foreground">Status das Fotos</h4>
              <Badge variant="outline" className={getPhotoDeliveryStatusColor(session.photoDeliveryStatus)}>
                <Package className="h-3 w-3 mr-1" />
                {getPhotoDeliveryStatusLabel(session.photoDeliveryStatus)}
              </Badge>
            </div>
          </div>

          <div className="space-y-3">
            {session.totalPhotos && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Total de Fotos</h4>
                <p className="text-sm text-foreground">{session.totalPhotos}</p>
              </div>
            )}
            
            {session.deliveredPhotos !== undefined && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Fotos Entregues</h4>
                <p className="text-sm text-foreground">{session.deliveredPhotos}</p>
              </div>
            )}
            
            {session.createdAt && (
              <div>
                <h4 className="text-sm font-medium text-muted-foreground">Data de Criação</h4>
                <p className="text-sm text-foreground">{formatDate(session.createdAt)}</p>
              </div>
            )}
          </div>
        </div>

        {session.notes && (
          <div className="pt-4 border-t">
            <h4 className="text-sm font-medium text-muted-foreground mb-2">Observações</h4>
            <p className="text-sm text-foreground bg-muted/50 p-3 rounded-md">
              {session.notes}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}; 