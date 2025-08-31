import React from "react";
import Link from "next/link";
import { TableRow, TableCell } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { UserCircle, Edit, Trash2 } from "lucide-react";
import { PaymentStatus, PhotoDeliveryStatus } from "@/types";
import {
  getPaymentStatusLabel,
  getPhotoDeliveryStatusLabel,
  formatDate,
} from "@/utils/helpers";
import { StatusIcon } from "./StatusIcon";
import { ClientWithSessions } from "@/hooks/useClientListWithSessions";

interface ClientTableRowProps {
  client: ClientWithSessions;
  paymentStatus:
    | "paid"
    | "pending"
    | "overdue"
    | "no_payment"
    | "other"
    | string;
  onDelete: (clientId: string) => void;
}

export const ClientTableRow: React.FC<ClientTableRowProps> = ({
  client,
  paymentStatus,
  onDelete,
}) => {
  const lastSession = client.sessions?.[0];
  const lastPayment = client.payments?.[0] || lastSession?.payment;

  // Destaca a linha se o pagamento estiver pendente ou atrasado
  const isHighlighted =
    paymentStatus === "overdue" || paymentStatus === "pending";

  return (
    <TableRow
      className={`cursor-pointer hover:bg-muted/50 border-b border-border dark:border-gray-600 dark:hover:bg-gray-700 ${
        isHighlighted ? "bg-red-50 dark:bg-red-950/20" : ""
      }`}
    >
      {/* Cliente */}
      <TableCell>
        <div className="flex items-center gap-3">
          <UserCircle className="h-8 w-8 text-muted-foreground dark:text-gray-400 flex-shrink-0" />
          <div className="flex items-center gap-2">
            <StatusIcon status={paymentStatus} />
            <div>
              <div className="font-medium text-foreground dark:text-gray-100">
                {client.firstName} {client.lastName}
              </div>
              <div className="text-sm text-muted-foreground dark:text-gray-400">
                {client.email}
              </div>
            </div>
          </div>
        </div>
      </TableCell>

      {/* Último Serviço */}
      <TableCell>
        {lastSession ? (
          <div className="text-sm">
            <div className="font-medium text-foreground dark:text-gray-100">
              {formatDate(lastSession.createdAt as unknown as string)}
            </div>
            <div className="text-muted-foreground dark:text-gray-400">
              {lastSession.serviceType}
            </div>
          </div>
        ) : (
          <span className="text-muted-foreground dark:text-gray-400">
            Nenhum serviço
          </span>
        )}
      </TableCell>

      {/* Valor */}
      <TableCell>
        {lastPayment ? (
          <div className="text-sm">
            <div className="font-medium text-foreground dark:text-gray-100">
              R$ {lastPayment.amount.toFixed(2)}
            </div>
            <div className="text-muted-foreground dark:text-gray-400">
              {lastPayment.method}
            </div>
          </div>
        ) : (
          <span className="text-muted-foreground dark:text-gray-400">
            Sem pagamento
          </span>
        )}
      </TableCell>

      {/* Status Pagamento */}
      <TableCell>
        {lastPayment ? (
          <div className="flex items-center gap-2">
            <StatusIcon status={paymentStatus} />
            <span className="text-sm dark:text-gray-100">
              {getPaymentStatusLabel(lastPayment.status as PaymentStatus)}
            </span>
          </div>
        ) : (
          <span className="text-muted-foreground dark:text-gray-400">
            Sem pagamento
          </span>
        )}
      </TableCell>

      {/* Fotos */}
      <TableCell>
        {lastSession ? (
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${
                lastSession.photoDeliveryStatus === "DELIVERED"
                  ? "bg-green-500"
                  : lastSession.photoDeliveryStatus === "PENDING"
                  ? "bg-yellow-500"
                  : "bg-red-500"
              }`}
            />
            <span className="text-sm dark:text-gray-100">
              {getPhotoDeliveryStatusLabel(
                lastSession.photoDeliveryStatus as PhotoDeliveryStatus
              )}
            </span>
          </div>
        ) : (
          <span className="text-muted-foreground dark:text-gray-400">N/A</span>
        )}
      </TableCell>

      {/* Ações */}
      <TableCell className="text-right">
        <div className="flex items-center justify-end gap-2">
          <Link href={`/clientes/${client.id}`}>
            <Button
              variant="ghost"
              size="sm"
              className="dark:text-gray-100 dark:hover:bg-gray-600"
            >
              <Edit className="h-4 w-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDelete(client.id)}
            className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};
