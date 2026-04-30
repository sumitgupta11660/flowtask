import React, { useEffect, useState, useCallback } from "react";
import { fetchTasks, createTask, updateTask, transitionStatus, deleteTask } from "../api/tasks";
import TaskCard from "../components/TaskCard";
import TaskForm from "../components/TaskForm";

const COLUMNS = [
  { key: "todo",        label: "To Do",       accent: "var(--todo)" },
  { key: "in_progress", label: "In Progress",  accent: "var(--progress)" },
  { key: "done",        label: "Done",         accent: "var(--done)" },
  { key: "cancelled",   label: "Cancelled",    accent: "var(--cancelled)" },
];

export default function Board() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editTask, setEditTask] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      setError(null);
      const data = await fetchTasks();
      setTasks(data);
    } catch {
      setError("Failed to load tasks. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleCreate = async (payload) => {
    await createTask(payload);
    setShowForm(false);
    loadTasks();
  };

  const handleEdit = async (payload) => {
    await updateTask(editTask.id, payload);
    setEditTask(null);
    loadTasks();
  };

  const handleStatusChange = async (id, status) => {
    await transitionStatus(id, status);
    loadTasks();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    await deleteTask(id);
    loadTasks();
  };

  const tasksByStatus = (status) => tasks.filter(t => t.status === status);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)" }}>
      {/* Header */}
      <header style={{
        borderBottom: "1px solid var(--border)",
        padding: "16px 32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        background: "var(--surface)90",
        backdropFilter: "blur(8px)",
        position: "sticky", top: 0, zIndex: 50,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{
            fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 800,
            background: "linear-gradient(135deg, var(--accent), #a78bfa)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}>
            FlowTask
          </span>
          <span style={{
            fontSize: 10, fontFamily: "var(--font-mono)", color: "var(--text-muted)",
            background: "var(--surface-2)", border: "1px solid var(--border)",
            padding: "2px 8px", borderRadius: 99,
          }}>
            {tasks.length} task{tasks.length !== 1 ? "s" : ""}
          </span>
        </div>

        <button
          onClick={() => setShowForm(true)}
          style={{
            padding: "9px 20px", borderRadius: "var(--radius)",
            background: "var(--accent)", color: "#fff",
            fontSize: 13, fontWeight: 500,
            display: "flex", alignItems: "center", gap: 6,
            transition: "opacity 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
          onMouseLeave={e => e.currentTarget.style.opacity = "1"}
        >
          + New Task
        </button>
      </header>

      {/* Board */}
      <main style={{ padding: "28px 32px" }}>
        {loading && (
          <div style={{ textAlign: "center", color: "var(--text-muted)", padding: "80px 0", fontFamily: "var(--font-mono)" }}>
            Loading...
          </div>
        )}

        {error && (
          <div style={{
            background: "#f76a6a15", border: "1px solid #f76a6a40",
            borderRadius: "var(--radius)", padding: 16, color: "var(--danger)",
            fontFamily: "var(--font-mono)", fontSize: 13, marginBottom: 24,
          }}>
            {error}
          </div>
        )}

        {!loading && (
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 20,
            alignItems: "start",
          }}>
            {COLUMNS.map(col => (
              <div key={col.key}>
                {/* Column Header */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  marginBottom: 14, padding: "0 4px",
                }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: "50%",
                    background: col.accent, display: "inline-block", flexShrink: 0,
                  }} />
                  <span style={{
                    fontFamily: "var(--font-mono)", fontSize: 11,
                    color: "var(--text-muted)", letterSpacing: "0.08em",
                    textTransform: "uppercase", fontWeight: 500,
                  }}>
                    {col.label}
                  </span>
                  <span style={{
                    marginLeft: "auto", fontSize: 11,
                    fontFamily: "var(--font-mono)", color: col.accent,
                    background: col.accent + "15",
                    padding: "0px 7px", borderRadius: 99,
                  }}>
                    {tasksByStatus(col.key).length}
                  </span>
                </div>

                {/* Tasks */}
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {tasksByStatus(col.key).length === 0 ? (
                    <div style={{
                      border: "1px dashed var(--border)",
                      borderRadius: "var(--radius)", padding: "24px 16px",
                      textAlign: "center", color: "var(--text-muted)",
                      fontSize: 12, fontFamily: "var(--font-mono)",
                    }}>
                      empty
                    </div>
                  ) : (
                    tasksByStatus(col.key).map(task => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        onStatusChange={handleStatusChange}
                        onEdit={setEditTask}
                        onDelete={handleDelete}
                      />
                    ))
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showForm && (
        <TaskForm onSubmit={handleCreate} onClose={() => setShowForm(false)} />
      )}

      {editTask && (
        <TaskForm onSubmit={handleEdit} onClose={() => setEditTask(null)} initial={editTask} />
      )}
    </div>
  );
}
