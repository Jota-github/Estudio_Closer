import { PrismaService } from '../../repositories/PrismaService';
export declare class SessionController {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createSession(createSessionData: {
        status: string;
        serviceType: string;
        photoDeliveryStatus?: string;
        clientId: string;
    }): Promise<({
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
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date | null;
            sessionId: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }) | {
        client: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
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
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date | null;
            sessionId: string | null;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }>;
    findAllSessions(page?: string, limit?: string, status?: string): Promise<{
        sessions: (({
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
            payments: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                clientId: string;
                amount: number;
                currency: string;
                method: string;
                dueDate: Date | null;
                sessionId: string | null;
            }[];
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        }) | {
            client: {
                name: {
                    firstName: string;
                    lastName: string;
                };
                address: {
                    street: string;
                    city: string;
                    state: string;
                    zipCode: string;
                };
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
            payments: {
                id: string;
                createdAt: Date;
                updatedAt: Date;
                status: string;
                clientId: string;
                amount: number;
                currency: string;
                method: string;
                dueDate: Date | null;
                sessionId: string | null;
            }[];
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            serviceType: string;
            photoDeliveryStatus: string;
            clientId: string;
        })[];
        total: number;
        page: number;
        totalPages: number;
    }>;
    getSessionsQuantity(): Promise<{
        quantity: number;
    }>;
    getSessionsThisMonth(): Promise<{
        quantity: number;
    }>;
    getPendingSessions(): Promise<{
        quantity: number;
    }>;
    getCompletedSessions(): Promise<{
        quantity: number;
    }>;
    getCancelledSessions(): Promise<{
        quantity: number;
    }>;
    getRefundedSessions(): Promise<{
        quantity: number;
    }>;
    findOneSession(id: string): Promise<({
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
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date | null;
            sessionId: string | null;
        }[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }) | {
        client: {
            name: {
                firstName: string;
                lastName: string;
            };
            address: {
                street: string;
                city: string;
                state: string;
                zipCode: string;
            };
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
        payments: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            status: string;
            clientId: string;
            amount: number;
            currency: string;
            method: string;
            dueDate: Date | null;
            sessionId: string | null;
        }[];
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }>;
    updateSessionStatus(id: string, { status }: {
        status: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }>;
    updatePhotoDeliveryStatus(id: string, { photoDeliveryStatus }: {
        photoDeliveryStatus: string;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }>;
    removeSession(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        status: string;
        serviceType: string;
        photoDeliveryStatus: string;
        clientId: string;
    }>;
    removeAllSessions(): Promise<{
        message: string;
    }>;
}
