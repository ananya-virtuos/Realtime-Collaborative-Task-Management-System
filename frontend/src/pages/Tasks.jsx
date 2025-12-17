import { useEffect, useState } from "react";
import api from "../api/axios";
import { useParams } from "react-router-dom";
import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import Navbar from "../components/Navbar";
import { useAuth } from "../auth/AuthContext";
import useTaskSocket from "../hooks/useTaskSocket";


export default function Tasks() {
  const { projectId } = useParams();
  //const [tasks, setTasks] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  /* useEffect(() => {
    fetchTasks();
  }, [projectId]);


  useTaskSocket(projectId, (data) => {
    if (!data || !data.event) return;

    if (data.event === "TASK_CREATED" && data.task) {
        setTasks((prev) => [...prev, data.task]);
    }

    if (data.event === "TASK_UPDATED" && data.task) {
        setTasks((prev) =>
        prev.map((t) => (t.id === data.task.id ? data.task : t))
        );
    }

    if (data.event === "TASK_DELETED") {
        setTasks((prev) => prev.filter((t) => t.id !== data.task_id));
    }
  });


  const fetchTasks = async () => {
    const res = await api.get(`/tasks/project/${projectId}`);
    setTasks(res.data);
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    await api.post("/tasks", {
      name,
      description,
      project_id: Number(projectId),
    });
    //setTasks((prev) => [...prev, res.data]);
    setName("");
    setDescription("");
    setLoading(false);
    //fetchTasks();
  };

  const toggleTask = async (taskId) => {
    await api.patch(`/tasks/${taskId}/toggle`);
    //fetchTasks();
  };

  const deleteTask = async (taskId) => {
    const confirm = window.confirm("Delete this task?");
    if (!confirm) return;

    await api.delete(`/tasks/${taskId}`);
    //fetchTasks();
  }; */

  const { data: tasks = [], isLoading } = useQuery({
    queryKey: ["tasks", projectId],
    queryFn: async () => {
      const res = await api.get(`/tasks/project/${projectId}`);
      return res.data;
    },
    enabled: !!projectId,
  });

  const createTask = useMutation({
    mutationFn: (payload) => api.post("/tasks", payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });
      setName("");
      setDescription("");
    },
  });

  const toggleTask = useMutation({
    mutationFn: (id) => api.patch(`/tasks/${id}/toggle`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });
    },
  });

  const deleteTask = useMutation({
    mutationFn: (id) => api.delete(`/tasks/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });
    },
  });

  useTaskSocket(projectId, (data) => {
    if (!data?.event) return;

    if (data.event.startsWith("TASK_")) {
      queryClient.invalidateQueries({
        queryKey: ["tasks", projectId],
      });
    }
  });

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    createTask.mutate({
      name,
      description,
      project_id: Number(projectId),
    });
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this task?")) return;
    deleteTask.mutate(id);
  };


  if (isLoading) return <p>Loading tasks...</p>;

  return (
    <>
    <Navbar />
    <div style={styles.page}>
      <h2 style={styles.title}>Project Tasks</h2>

      {/* Create Task */}
      {user && (user.role === "ADMIN" || user.role === "MANAGER") && (
        <form onSubmit={handleCreateTask} style={styles.createCard}>
            <h3>Create New Task</h3>

            <input
            style={styles.input}
            placeholder="Task name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            />

            <textarea
            style={{ ...styles.input, height: "70px" }}
            placeholder="Task description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            />

            <button style={styles.button} disabled={createTask.isPending}>
            {createTask.isPending ? "Creating..." : "Create Task"}
            </button>
        </form>
      )}

      {tasks.length === 0 && <p>No tasks found for this project.</p>}

      {/* Task List */}
      <div style={styles.list}>
        {tasks.map((t) => (
          <div key={t.id} style={styles.card}>
            <div>
              <h4 style={styles.taskName}>{t.name}</h4>
              <p style={styles.taskDesc}>
                {t.description || "No description"}
              </p>
            </div>

            <div style={styles.footer}>
              <span>ID: {t.id}</span>

              <button
                style={{
                  ...styles.toggle,
                  background: t.is_active ? "#dcfce7" : "#fee2e2",
                  color: t.is_active ? "#166534" : "#991b1b",
                }}
                onClick={() => toggleTask.mutate(t.id)}
              >
                {t.is_active ? "Active" : "Inactive"}
              </button>
              
              {user && (user.role === "ADMIN" || user.role === "MANAGER") && (
                <button
                    style={styles.delete}
                    onClick={() => handleDelete(t.id)}
                    title="Delete task"
                >
                    🗑️
                </button>
               )}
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
    maxWidth: "900px",
    margin: "0 auto",
  },
  title: {
    fontSize: "1.7rem",
    fontWeight: 600,
    marginBottom: "1.5rem",
  },
  createCard: {
    background: "#ffffff",
    padding: "1.5rem",
    borderRadius: "12px",
    boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
    marginBottom: "2rem",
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
  list: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  },
  card: {
    background: "#ffffff",
    padding: "1.25rem",
    borderRadius: "12px",
    boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  taskName: {
    fontSize: "1.05rem",
    fontWeight: 600,
    marginBottom: "0.25rem",
  },
  taskDesc: {
    fontSize: "0.9rem",
    color: "#6b7280",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    fontSize: "0.8rem",
  },
  toggle: {
    border: "none",
    padding: "0.35rem 0.7rem",
    borderRadius: "999px",
    fontSize: "0.75rem",
    cursor: "pointer",
  },
  delete: {
    border: "none",
    background: "transparent",
    cursor: "pointer",
    fontSize: "1rem",
    color: "#dc2626",
  },
};
