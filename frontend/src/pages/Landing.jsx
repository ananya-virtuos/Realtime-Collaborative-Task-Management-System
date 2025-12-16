import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function Landing() {
  const navigate = useNavigate();
  const { token } = useAuth();

  if (token) {
    navigate("/projects");
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h1 style={styles.title}>
          Realtime Collaborative Task & Workflow Management System
        </h1>

        <p style={styles.subtitle}>
          Manage projects, tasks, and teams with real-time updates using
          FastAPI, React, and WebSockets.
        </p>

        <div style={styles.actions}>
          <button
            style={styles.primaryButton}
            onClick={() => navigate("/login")}
          >
            Sign In
          </button>

          <button
            style={styles.secondaryButton}
            onClick={() => navigate("/register")}
          >
            Register
          </button>
        </div>
      </div>
    </div>
  );
}
const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
    padding: "1rem",
  },
  card: {
    maxWidth: "700px",
    background: "#ffffff",
    padding: "3rem",
    borderRadius: "16px",
    textAlign: "center",
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 700,
    marginBottom: "1rem",
    color: "#111827",
  },
  subtitle: {
    fontSize: "1rem",
    color: "#6b7280",
    marginBottom: "2.5rem",
    lineHeight: 1.6,
  },
  actions: {
    display: "flex",
    justifyContent: "center",
    gap: "1rem",
  },
  primaryButton: {
    padding: "0.75rem 1.5rem",
    background: "#4f46e5",
    color: "#ffffff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "0.95rem",
    cursor: "pointer",
  },
  secondaryButton: {
    padding: "0.75rem 1.5rem",
    background: "#ffffff",
    color: "#4f46e5",
    border: "1px solid #4f46e5",
    borderRadius: "8px",
    fontWeight: 600,
    fontSize: "0.95rem",
    cursor: "pointer",
  },
};
