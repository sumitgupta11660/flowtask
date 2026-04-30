import React from "react";

const CONFIG = {
  todo:        { label: "To Do",       color: "var(--todo)",      bg: "var(--todo-dim)" },
  in_progress: { label: "In Progress", color: "var(--progress)",  bg: "var(--progress-dim)" },
  done:        { label: "Done",        color: "var(--done)",      bg: "var(--done-dim)" },
  cancelled:   { label: "Cancelled",   color: "var(--cancelled)", bg: "var(--cancelled-dim)" },
};

export default function StatusBadge({ status }) {
  const cfg = CONFIG[status] || CONFIG.todo;
  return (
    <span style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 5,
      padding: "2px 10px",
      borderRadius: 99,
      fontSize: 11,
      fontFamily: "var(--font-mono)",
      fontWeight: 500,
      letterSpacing: "0.04em",
      background: cfg.bg,
      color: cfg.color,
      border: `1px solid ${cfg.color}30`,
    }}>
      <span style={{
        width: 5, height: 5, borderRadius: "50%",
        background: cfg.color, display: "inline-block",
      }} />
      {cfg.label}
    </span>
  );
}
