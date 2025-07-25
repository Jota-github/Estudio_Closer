import { Session } from "@shared/Session/types/Session";
import { SessionId } from "@shared/Session/vo/SessionId";
import { ESessionStatus } from "@shared/Session/enums/ESessionStatus";
import { EServiceType } from "@shared/Session/enums/EServiceType";
import { EPhotoDeliveryStatus } from "@shared/Session/enums/EPhotoDeliveryStatus";

export class SessionMapper {
  static toDomain(session: any): Session {
    return {
      id: new SessionId(session.id),
      status: session.status as ESessionStatus,
      serviceType: session.serviceType as EServiceType,
      photoDeliveryStatus: session.photoDeliveryStatus as EPhotoDeliveryStatus,
      clientId: session.clientId,
    };
  }

  static toPersistence(session: Session): any {
    return {
      id: session.id.value,
      status: session.status,
      serviceType: session.serviceType,
      photoDeliveryStatus: session.photoDeliveryStatus,
      clientId: session.clientId,
    };
  }
} 