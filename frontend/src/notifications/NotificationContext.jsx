import { createContext, useContext, useState } from "react";

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  const addNotification = (notification) => {
    setNotifications((prev) => [
      {
        id: notification.id,
        message: notification.message,
        read: false,
        created_at: notification.created_at,
      },
      ...prev,
    ]);
    setUnreadCount((c) => c + 1);
  };

  const markAllRead = () => {
    setNotifications((prev) =>
      prev.map((n) => ({ ...n, read: true }))
    );
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };



  return (
    <NotificationContext.Provider
      value={{ notifications, unreadCount, addNotification, markAllRead ,clearNotifications}}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => useContext(NotificationContext);
