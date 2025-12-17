import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import NotificationBell from "./NotificationBell";
import useNotificationSocket from "../hooks/useNotificationSocket"; 
import { useNotifications } from "../notifications/NotificationContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { clearNotifications } = useNotifications();


  useNotificationSocket();
  
  const handleLogout = () => {
    clearNotifications();
    logout();
    navigate("/");
  };

  return (
    <div style={styles.nav}>
      <div style={styles.left}>
        <span style={styles.brand}>Task Manager</span>
        {user && (
          <span style={styles.role}>
            {user.role}
          </span>
        )}
      </div>

      <div style={styles.right}>
        <NotificationBell />
        <button onClick={handleLogout} style={styles.logout}>
          Logout
        </button>
      </div>
    </div>
  );
}
const styles = {
  nav: {
    height: "60px",
    background: "#ffffff",
    borderBottom: "1px solid #e5e7eb",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 1.5rem",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  left: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
  },
  brand: {
    fontWeight: 700,
    fontSize: "1.1rem",
  },
  role: {
    background: "#eef2ff",
    color: "#4338ca",
    padding: "0.25rem 0.6rem",
    borderRadius: "999px",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  logout: {
    background: "#ef4444",
    color: "#fff",
    border: "none",
    padding: "0.45rem 0.9rem",
    borderRadius: "8px",
    fontSize: "0.8rem",
    cursor: "pointer",
  },
  right: {
    display: "flex",
    gap: "1.5rem",
    alignItems: "center",
  },
  logo: { cursor: "pointer" },
};
