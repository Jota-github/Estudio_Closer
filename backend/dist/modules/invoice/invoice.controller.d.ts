import { PrismaService } from '../../repositories/PrismaService';
import { Response } from 'express';
export declare class InvoiceController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAllInvoices(page?: string, limit?: string, status?: string, clientId?: string): Promise<{
        invoices: {
            id: string;
            number: string;
            amount: number;
            status: string;
            dueDate: Date;
            issueDate: Date;
            clientId: string;
            client: {
                firstName: string;
                lastName: string;
                email: string;
                phone: string;
                instagram: string | null;
                photoUrl: string | null;
                street: string;
                city: string;
                state: string;
                zipCode: string;
                id: string;
                createdAt: Date;
                updatedAt: Date;
            };
            sessionId: string;
            description: string;
            serviceType: string;
            createdAt: Date;
            updatedAt: Date;
        }[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    findOneInvoice(id: string): Promise<{
        id: string;
        number: string;
        amount: number;
        status: string;
        dueDate: Date;
        issueDate: Date;
        clientId: string;
        client: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        sessionId: string;
        description: string;
        serviceType: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    createInvoice(createInvoiceData: {
        sessionId: string;
        amount: number;
        dueDate?: string;
        description?: string;
    }): Promise<{
        id: string;
        number: string;
        amount: number;
        status: string;
        dueDate: Date;
        issueDate: Date;
        clientId: string;
        client: {
            firstName: string;
            lastName: string;
            email: string;
            phone: string;
            instagram: string | null;
            photoUrl: string | null;
            street: string;
            city: string;
            state: string;
            zipCode: string;
            id: string;
            createdAt: Date;
            updatedAt: Date;
        };
        sessionId: string;
        description: string;
        serviceType: string;
        createdAt: Date;
        updatedAt: Date;
    }>;
    updateInvoiceStatus(id: string, { status }: {
        status: string;
    }): Promise<{
        id: string;
        status: string;
        updatedAt: Date;
    }>;
    generateInvoicePdf(id: string, res: Response): Promise<Response<any, Record<string, any>>>;
    sendInvoiceByEmail(id: string, { email }: {
        email: string;
    }): Promise<{
        message: string;
        success: boolean;
    }>;
    sendInvoiceByWhatsapp(id: string, { phone }: {
        phone: string;
    }): Promise<{
        message: string;
        success: boolean;
    }>;
}
