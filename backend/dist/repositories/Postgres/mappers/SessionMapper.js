"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionMapper = void 0;
const SessionId_1 = require("../../../shared/Session/vo/SessionId");
class SessionMapper {
    static toDomain(session) {
        return {
            id: new SessionId_1.SessionId(session.id),
            status: session.status,
            serviceType: session.serviceType,
            photoDeliveryStatus: session.photoDeliveryStatus,
            clientId: session.clientId,
        };
    }
    static toPersistence(session) {
        return {
            id: session.id.value,
            status: session.status,
            serviceType: session.serviceType,
            photoDeliveryStatus: session.photoDeliveryStatus,
            clientId: session.clientId,
        };
    }
}
exports.SessionMapper = SessionMapper;
