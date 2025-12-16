import { useState } from "react";
import { useNotifications } from "../notifications/NotificationContext";

export default function NotificationBell() {
  const { notifications, unreadCount, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  const toggle = () => {
    setOpen(!open);
    if (!open) markAllRead();
  };

  return (
    <div style={{ position: "relative" }}>
      <button onClick={toggle} style={styles.bell}>
        🔔
        {unreadCount > 0 && (
          <span style={styles.badge}>{unreadCount}</span>
        )}
      </button>

      {open && (
        <div style={styles.dropdown}>
          {notifications.length === 0 && (
            <p style={styles.empty}>No notifications</p>
          )}

          {notifications.map((n) => (
            <div key={n.id} style={styles.item}>
              {n.message}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  bell: {
    fontSize: "1.4rem",
    background: "transparent",
    border: "none",
    cursor: "pointer",
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: "-5px",
    right: "-8px",
    background: "#dc2626",
    color: "#fff",
    borderRadius: "999px",
    fontSize: "0.7rem",
    padding: "2px 6px",
  },
  dropdown: {
    position: "absolute",
    right: 0,
    top: "2.2rem",
    width: "280px",
    background: "#fff",
    boxShadow: "0 10px 30px rgba(0,0,0,0.15)",
    borderRadius: "8px",
    zIndex: 100,
    maxHeight: "300px",
    overflowY: "auto",
  },
  item: {
    padding: "0.7rem",
    borderBottom: "1px solid #e5e7eb",
    fontSize: "0.85rem",
  },
  empty: {
    padding: "0.7rem",
    color: "#6b7280",
    fontSize: "0.85rem",
  },
};
