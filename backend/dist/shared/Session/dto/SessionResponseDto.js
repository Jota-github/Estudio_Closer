"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionResponseDto = void 0;
class SessionResponseDto {
    static fromDomain(session) {
        return {
            id: session.id.value,
            status: session.status,
            serviceType: session.serviceType,
            photoDeliveryStatus: session.photoDeliveryStatus,
            clientId: session.clientId,
        };
    }
}
exports.SessionResponseDto = SessionResponseDto;
