import React, { useState } from "react";
import { aiSuggest } from "../api/tasks";

const PRIORITIES = ["low", "medium", "high"];

const inputStyle = {
  width: "100%",
  background: "var(--surface)",
  border: "1px solid var(--border)",
  borderRadius: "var(--radius)",
  color: "var(--text)",
  padding: "10px 14px",
  fontSize: 14,
  outline: "none",
  transition: "border-color 0.15s",
};

const labelStyle = {
  display: "block",
  fontSize: 11,
  fontFamily: "var(--font-mono)",
  color: "var(--text-muted)",
  marginBottom: 6,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
};

export default function TaskForm({ onSubmit, onClose, initial = {} }) {
  const [title, setTitle] = useState(initial.title || "");
  const [description, setDescription] = useState(initial.description || "");
  const [priority, setPriority] = useState(initial.priority || "medium");
  const [tags, setTags] = useState((initial.tags || []).join(", "));
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState(null);
  const [error, setError] = useState(null);

  const handleAISuggest = async () => {
    if (!title.trim()) { setAiError("Enter a title first."); return; }
    setAiLoading(true);
    setAiError(null);
    try {
      const suggestion = await aiSuggest(title, description);
      setPriority(suggestion.priority);
      setTags(suggestion.tags.join(", "));
      if (!description && suggestion.summary) setDescription(suggestion.summary);
    } catch {
      setAiError("AI suggestion failed. Try again.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async () => {
    if (!title.trim()) { setError("Title is required."); return; }
    setError(null);
    const parsedTags = tags.split(",").map(t => t.trim()).filter(Boolean);
    await onSubmit({ title: title.trim(), description: description.trim() || null, priority, tags: parsedTags });
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)",
      display: "flex", alignItems: "center", justifyContent: "center",
      zIndex: 100, backdropFilter: "blur(4px)",
      animation: "fadeIn 0.15s ease",
    }}>
      <style>{`@keyframes fadeIn { from { opacity: 0; transform: scale(0.97); } to { opacity: 1; transform: scale(1); } }`}</style>
      <div style={{
        background: "var(--surface-2)", border: "1px solid var(--border)",
        borderRadius: 16, padding: 28, width: "100%", maxWidth: 480,
        boxShadow: "0 24px 80px rgba(0,0,0,0.6)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 20 }}>
            {initial.id ? "Edit Task" : "New Task"}
          </h2>
          <button onClick={onClose} style={{ background: "none", color: "var(--text-muted)", fontSize: 20, lineHeight: 1 }}>×</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div>
            <label style={labelStyle}>Title *</label>
            <input
              style={inputStyle}
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>

          <div>
            <label style={labelStyle}>Description</label>
            <textarea
              style={{ ...inputStyle, resize: "vertical", minHeight: 80 }}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Optional details..."
            />
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>Priority</label>
              <select
                style={inputStyle}
                value={priority}
                onChange={e => setPriority(e.target.value)}
              >
                {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div style={{ flex: 2 }}>
              <label style={labelStyle}>Tags (comma separated)</label>
              <input
                style={inputStyle}
                value={tags}
                onChange={e => setTags(e.target.value)}
                placeholder="frontend, auth, bug"
              />
            </div>
          </div>

          <button
            onClick={handleAISuggest}
            disabled={aiLoading}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: "var(--radius)",
              background: aiLoading ? "var(--accent-dim)" : "var(--accent-dim)",
              color: aiLoading ? "var(--text-muted)" : "var(--accent)",
              border: "1px dashed var(--accent)50",
              fontSize: 13,
              fontFamily: "var(--font-mono)",
              letterSpacing: "0.03em",
              transition: "all 0.2s",
            }}
          >
            {aiLoading ? "✦ Thinking..." : "✦ AI Suggest Priority & Tags"}
          </button>
          {aiError && <p style={{ color: "var(--danger)", fontSize: 12 }}>{aiError}</p>}

          {error && <p style={{ color: "var(--danger)", fontSize: 12 }}>{error}</p>}

          <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 4 }}>
            <button
              onClick={onClose}
              style={{
                padding: "9px 20px", borderRadius: "var(--radius)",
                background: "var(--surface)", color: "var(--text-muted)",
                border: "1px solid var(--border)", fontSize: 13,
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              style={{
                padding: "9px 24px", borderRadius: "var(--radius)",
                background: "var(--accent)", color: "#fff",
                fontSize: 13, fontWeight: 500,
              }}
            >
              {initial.id ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
