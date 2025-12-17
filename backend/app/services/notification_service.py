from sqlmodel import Session
from app.core.database import engine
from app.models.notification import Notification
from app.websockets.routes import manager


async def send_notification(user_id: int, message: str):
    with Session(engine) as session:
        notification = Notification(
            user_id=user_id,
            message=message,
            is_read=False,
        )
        session.add(notification)
        session.commit()
        session.refresh(notification)

    # realtime push 
    await manager.send_to_user(
        user_id,
        {
            "event": "NOTIFICATION",
            "notification": {
                "id": notification.id,
                "message": notification.message,
                "created_at": notification.created_at.isoformat(),
            },
        },
    )
