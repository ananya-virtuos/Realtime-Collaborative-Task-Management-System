import { useEffect, useState } from "react";
import api from "../api/axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import Navbar from "../components/Navbar";
import useProjectSocket from "../hooks/useProjectSocket";

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    const res = await api.get("/projects");
    setProjects(res.data);
  };

  useProjectSocket((data) => {
    if (data.event === "PROJECT_CREATED") {
        setProjects((prev) => [...prev, data.project]);
    }

    if (data.event === "PROJECT_DELETED") {
        setProjects((prev) =>
        prev.filter((p) => p.id !== data.project_id)
        );
    }
  });


  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    await api.post("/projects", { name, description });
    setName("");
    setDescription("");
    setLoading(false);
    //fetchProjects();
  };

  const deleteProject = async (projectId, e) => {
    e.stopPropagation(); 
    const confirm = window.confirm("Delete this project and all its tasks?");
    if (!confirm) return;

    await api.delete(`/projects/${projectId}`);
    //fetchProjects();
  };


  return (
    <>
    <Navbar />
    <div style={styles.page}>
      <div style={styles.header}>
        <h2 style={styles.title}>Projects</h2>
      </div>

      {/* Create Project */}
      {user && (user.role === "ADMIN" || user.role === "MANAGER") && (
        <form onSubmit={handleCreateProject} style={styles.createCard}>
            <h3>Create New Project</h3>

            <input
                style={styles.input}
                placeholder="Project name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
            />

            <textarea
                style={{ ...styles.input, height: "70px" }}
                placeholder="Project description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
            />

            <button style={styles.button} disabled={loading}>
                {loading ? "Creating..." : "Create Project"}
            </button>
        </form>
      )}

      {user && (user.role === "MEMBER" && projects.length === 0) && (
        <p>You have no projects assigned. Please contact your manager.</p>
      )}

      {/* Project List */}
      <div style={styles.grid}>
        {projects.map((p) => (
          <div
            key={p.id}
            style={styles.card}
            onClick={() => navigate(`/tasks/${p.id}`)}
          >
            <div style={styles.cardHeader}>
                <h4 style={styles.projectName}>{p.name}</h4>

                {user && (user.role === "ADMIN" || user.role === "MANAGER") && (
                    <button
                    style={styles.delete}
                    onClick={(e) => deleteProject(p.id, e)}
                    title="Delete project"
                    >
                    🗑️
                    </button>
                )}
            </div>

            <p style={styles.projectDesc}>
              {p.description || "No description"}
            </p>

            <div style={styles.meta}>
              <span>ID: {p.id}</span>
              <span
                style={{
                  color: p.is_active ? "#16a34a" : "#dc2626",
                  fontWeight: 500,
                }}
              >
                {p.is_active ? "Active" : "Inactive"}
              </span>
            </div>
            
          </div>
        ))}
      </div>
    </div>
    </>
  );
}
const styles = {
  page: {
    padding: "2rem",
    maxWidth: "1100px",
    margin: "0 auto",
  },
  header: {
    marginBottom: "1.5rem",
  },
  title: {
    fontSize: "1.8rem",
    fontWeight: 600,
  },
  createCard: {
    background: "#ffffff",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: "2rem",
    maxWidth: "500px",
  },
  input: {
    width: "100%",
    padding: "0.7rem",
    marginBottom: "1rem",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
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
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: "1.5rem",
  },
  card: {
    background: "#ffffff",
    padding: "1.25rem",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
    cursor: "pointer",
    transition: "transform 0.2s ease",
  },
  projectName: {
    marginBottom: "0.4rem",
    fontSize: "1.1rem",
    fontWeight: 600,
  },
  projectDesc: {
    fontSize: "0.9rem",
    color: "#6b7280",
    marginBottom: "1rem",
  },
  meta: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.8rem",
    color: "#374151",
  },
  cardHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  delete: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "1rem",
    color: "#dc2626",
  },

};
