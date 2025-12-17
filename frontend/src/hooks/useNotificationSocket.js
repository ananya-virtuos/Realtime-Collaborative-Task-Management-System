import { useEffect } from "react";
import { useNotifications } from "../notifications/NotificationContext";

export default function useNotificationSocket() {
  const { addNotification } = useNotifications();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const ws = new WebSocket(
      `ws://127.0.0.1:8000/ws/notifications?token=${token}`
    );

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.event === "NOTIFICATION") {
        addNotification(data.notification);
      }
    };

    return () => ws.close();
  }, [addNotification]);
}
