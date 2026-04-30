import React, { useState } from "react";
import StatusBadge from "./StatusBadge";

const NEXT_TRANSITIONS = {
  todo:        ["in_progress", "cancelled"],
  in_progress: ["done", "cancelled"],
  done:        [],
  cancelled:   [],
};

const TRANSITION_LABELS = {
  in_progress: "▶ Start",
  done:        "✓ Mark Done",
  cancelled:   "✕ Cancel",
};

const PRIORITY_COLOR = {
  low:    "#4a9eff",
  medium: "#f7a84a",
  high:   "#f76a6a",
};

export default function TaskCard({ task, onStatusChange, onEdit, onDelete }) {
  const [expanded, setExpanded] = useState(false);
  const nextStates = NEXT_TRANSITIONS[task.status] || [];

  return (
    <div style={{
      background: "var(--surface)",
      border: "1px solid var(--border)",
      borderRadius: "var(--radius)",
      padding: "14px 16px",
      transition: "border-color 0.15s, transform 0.1s",
      cursor: "default",
      animation: "slideIn 0.2s ease",
    }}
      onMouseEnter={e => e.currentTarget.style.borderColor = "var(--accent)50"}
      onMouseLeave={e => e.currentTarget.style.borderColor = "var(--border)"}
    >
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }`}</style>

      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
            <StatusBadge status={task.status} />
            <span style={{
              fontSize: 10, fontFamily: "var(--font-mono)",
              color: PRIORITY_COLOR[task.priority],
              background: PRIORITY_COLOR[task.priority] + "20",
              padding: "1px 8px", borderRadius: 99,
              textTransform: "uppercase", letterSpacing: "0.06em",
            }}>
              {task.priority}
            </span>
          </div>

          <p style={{ fontWeight: 500, fontSize: 14, marginBottom: 4, lineHeight: 1.4 }}>{task.title}</p>

          {task.description && (
            <p style={{ color: "var(--text-muted)", fontSize: 12, lineHeight: 1.5, marginBottom: 6 }}>
              {expanded || task.description.length < 100
                ? task.description
                : task.description.slice(0, 100) + "..."}
              {task.description.length >= 100 && (
                <span
                  onClick={() => setExpanded(!expanded)}
                  style={{ color: "var(--accent)", cursor: "pointer", marginLeft: 4 }}
                >
                  {expanded ? " less" : " more"}
                </span>
              )}
            </p>
          )}

          {task.tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
              {task.tags.map(tag => (
                <span key={tag} style={{
                  fontSize: 10, fontFamily: "var(--font-mono)",
                  color: "var(--text-muted)", background: "var(--surface-2)",
                  padding: "1px 8px", borderRadius: 99,
                  border: "1px solid var(--border)",
                }}>
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
          {task.status !== "done" && task.status !== "cancelled" && (
            <button
              onClick={() => onEdit(task)}
              style={{
                background: "none", color: "var(--text-muted)",
                fontSize: 13, padding: "2px 6px", borderRadius: 6,
                transition: "color 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--text)"}
              onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
            >
              ✎
            </button>
          )}
          <button
            onClick={() => onDelete(task.id)}
            style={{
              background: "none", color: "var(--text-muted)",
              fontSize: 13, padding: "2px 6px", borderRadius: 6,
              transition: "color 0.15s",
            }}
            onMouseEnter={e => e.currentTarget.style.color = "var(--danger)"}
            onMouseLeave={e => e.currentTarget.style.color = "var(--text-muted)"}
          >
            ✕
          </button>
        </div>
      </div>

      {nextStates.length > 0 && (
        <div style={{ display: "flex", gap: 6, marginTop: 10, borderTop: "1px solid var(--border)", paddingTop: 10 }}>
          {nextStates.map(s => (
            <button
              key={s}
              onClick={() => onStatusChange(task.id, s)}
              style={{
                padding: "5px 12px", borderRadius: 6,
                background: "var(--surface-2)", color: "var(--text-muted)",
                border: "1px solid var(--border)", fontSize: 11,
                fontFamily: "var(--font-mono)", transition: "all 0.15s",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "var(--accent-dim)";
                e.currentTarget.style.color = "var(--accent)";
                e.currentTarget.style.borderColor = "var(--accent)50";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "var(--surface-2)";
                e.currentTarget.style.color = "var(--text-muted)";
                e.currentTarget.style.borderColor = "var(--border)";
              }}
            >
              {TRANSITION_LABELS[s]}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
