import { useState } from "react";
import { useAuth } from "../auth/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  /* const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(email, password);
      navigate("/projects");
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  }; */

  const loginMutation = useMutation({
    mutationFn: () => login(email, password),
    onSuccess: () => {
      navigate("/projects");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    loginMutation.mutate();
  };


  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.card}>
        <h2 style={styles.title}>Welcome Back</h2>
        <p style={styles.subtitle}>Login to your account</p>

        {/* {error && <p style={styles.error}>{error}</p>} */}

        {loginMutation.isError && (
          <p style={styles.error}>Invalid email or password</p>
        )}

        <label style={styles.label}>Email</label>
        <input
          style={styles.input}
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />

        <button style={styles.button} disabled={loginMutation.isPending}>
          {loginMutation.isPending ? "Logging in..." : "Login"}
        </button>

        <p style={styles.footer}>
          Don’t have an account? <Link to="/register">Register</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    width: "100vw",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "linear-gradient(135deg, #eef2ff, #f8fafc)",
  },
  card: {
    width: "100%",
    maxWidth: "400px",
    padding: "2rem",
    borderRadius: "12px",
    background: "#ffffff",
    boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
  },
  title: {
    marginBottom: "0.25rem",
    textAlign: "center",
    fontSize: "1.6rem",
    fontWeight: 600,
  },
  subtitle: {
    marginBottom: "1.5rem",
    textAlign: "center",
    color: "#6b7280",
    fontSize: "0.9rem",
  },
  label: {
    display: "block",
    marginBottom: "0.3rem",
    fontSize: "0.85rem",
    fontWeight: 500,
  },
  input: {
    width: "100%",
    padding: "0.65rem",
    marginBottom: "1.1rem",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    outline: "none",
    fontSize: "0.9rem",
  },
  button: {
    width: "100%",
    padding: "0.75rem",
    background: "#4f46e5",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    fontWeight: 600,
    cursor: "pointer",
    fontSize: "0.95rem",
  },
  footer: {
    marginTop: "1rem",
    textAlign: "center",
    fontSize: "0.85rem",
  },
  error: {
    background: "#fee2e2",
    color: "#991b1b",
    padding: "0.6rem",
    borderRadius: "8px",
    marginBottom: "1rem",
    fontSize: "0.85rem",
    textAlign: "center",
  },
};
