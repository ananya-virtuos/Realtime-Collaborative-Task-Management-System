from app.websockets.routes import manager
from app.models.notification import Notification
from sqlmodel import Session

async def send_notification(session: Session, user_id: int, message: str, project_id: int):
    notification = Notification(
        user_id=user_id,
        message=message,
        is_read=False
    )
    session.add(notification)
    session.commit()
    session.refresh(notification)

    await manager.broadcast(
        0,
        {
            "event": "NOTIFICATION",
            "message": message,
        },
    )
