import { useCallback, useEffect, useRef, useState } from "react";
import { Sparkles, WandSparkles, Send, Trash2, CalendarDays, Check, X, Pencil } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkBreaks from "remark-breaks";
import { suggestTasks, generateDailyPlan, sendChatMessage } from "../services/aiApi";
import { createTask } from "../services/taskApi";


// helper functions for date handling
const todayString = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const isValidDateString = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return date.getFullYear() === y && date.getMonth() === m - 1 && date.getDate() === d;
};

const formatDate = (value) =>
  new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });


export function AITaskGenerator() {
  const [goal, setGoal] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const generate = async (event) => {
    event.preventDefault();
    if (goal.trim().length < 3) return setError("Goal must be at least 3 characters");
    setLoading(true); setError(""); setSuggestions([]);
    try {
      const { data } = await suggestTasks(goal.trim());
      setSuggestions(data.data.map((item, index) => ({
        ...item,
        dueDate: item.dueDate || "", // "" means Gemini found no timeline
        editing: false,
        uid: crypto.randomUUID?.() || String(index),
        selected: true
      })));
    } catch (err) {
      setError(err.response?.data?.message || "Could not generate tasks");
    } finally { setLoading(false); }
  };

  const saveSelected = async () => {
    const selected = suggestions.filter((item) => item.selected);
    if (!selected.length) return setError("Select at least one task");

    // every selected task needs a valid due date before anything is saved
    if (selected.some((item) => !isValidDateString(item.dueDate))) {
      // open the date picker on the cards that still need a date
      setSuggestions((items) => items.map((item) => item.selected && !isValidDateString(item.dueDate) ? { ...item, editing: true } : item));
      return setError("Please set a due date for all selected tasks.");
    }
    if (selected.some((item) => item.dueDate < todayString())) return setError("Due dates cannot be in the past.");

    setSaving(true); setError("");
    try {
      await Promise.all(
        selected.map(({ title, description, priority, dueDate }) =>
          createTask({ title, description, priority, dueDate })
        )
      );

      setNotice(`${selected.length} task${selected.length === 1 ? "" : "s"} saved successfully`);

      // Clear generated suggestions and reset the input
      setSuggestions([]);
      setGoal("");

    } catch (err) {
      setError(err.response?.data?.message || "Could not save selected tasks");
    } finally {
      setSaving(false);
    }
  };

  const updateSuggestion = (uid, changes) => setSuggestions((items) => items.map((item) => item.uid === uid ? { ...item, ...changes } : item));
  const selectedCount = suggestions.filter((item) => item.selected).length;

  return (
    <div className="ai-page">
      <div className="page-heading ai-heading"><div><span className="eyebrow"><Sparkles size={14} /> AI WORKSPACE</span><h2>AI Task Generator</h2><p>Turn your ideas into actionable tasks with AI.</p></div></div>
      <form className="generator-form panel" onSubmit={generate}>
        <label>Describe your goal or project</label>
        <textarea value={goal} onChange={(e) => setGoal(e.target.value)} placeholder="Example: Plan a product launch for our new mobile app..." maxLength={500} rows={4} />
        <div className="generator-footer"><span>{goal.length}/500</span><button className="gradient-button" disabled={loading}><WandSparkles size={17} />{loading ? "Generating..." : "Generate Tasks"}</button></div>
      </form>
      {error && <div className="alert error">{error}</div>}
      {notice && <div className="alert success">{notice}</div>}
      {suggestions.length > 0 && (
        <section className="suggestions-section">
          <div className="suggestions-header">
            <div><h3>Generated Suggestions</h3><span>{selectedCount} of {suggestions.length} selected</span></div>
            <div><button className="text-button" onClick={() => setSuggestions((items) => items.map((item) => ({ ...item, selected: true })))}>Select All</button><button className="text-button" onClick={() => setSuggestions((items) => items.map((item) => ({ ...item, selected: false })))}>Deselect All</button><button className="primary-button" onClick={saveSelected} disabled={saving}><Check size={16} />{saving ? "Saving..." : "Save Selected Tasks"}</button></div>
          </div>
          <div className="suggestion-grid">
            {suggestions.map((item) => (
              <article className={`suggestion-card ${item.selected ? "selected" : ""}`} key={item.uid}>
                <div className="suggestion-top"><input type="checkbox" checked={item.selected} onChange={(e) => updateSuggestion(item.uid, { selected: e.target.checked })} /><span className={`priority ${item.priority?.toLowerCase()}`}>{item.priority}</span><button className="remove-button" onClick={() => setSuggestions((items) => items.filter((suggestion) => suggestion.uid !== item.uid))} aria-label="Remove suggestion"><X size={16} /></button></div>
                <input className="suggestion-title" value={item.title} onChange={(e) => updateSuggestion(item.uid, { title: e.target.value })} />
                <textarea value={item.description} onChange={(e) => updateSuggestion(item.uid, { description: e.target.value })} rows={3} />
                <select value={item.priority} onChange={(e) => updateSuggestion(item.uid, { priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select>
                <div className="suggestion-due">
                  {item.dueDate
                    ? <span><CalendarDays size={14} />Due {formatDate(item.dueDate)}</span>
                    : <span className="due-missing"><CalendarDays size={14} />Due date not set</span>}
                  <button type="button" className="text-button" onClick={() => updateSuggestion(item.uid, { editing: !item.editing })}><Pencil size={13} />{item.editing ? "Done" : "Edit"}</button>
                </div>
                {item.editing && <input type="date" className="suggestion-date" value={item.dueDate} min={todayString()} onChange={(e) => updateSuggestion(item.uid, { dueDate: e.target.value })} aria-label="Due date" />}
              </article>
            ))}
          </div>
        </section>
      )}
      {!loading && suggestions.length === 0 && <div className="ai-empty panel"><div><WandSparkles size={24} /></div><h3>Ready to turn ideas into action</h3><p>Enter a goal above and let AI build an actionable task plan.</p></div>}
    </div>
  );
}

export function AIDailyPlanner() {
  const [date, setDate] = useState(todayString);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const requestIdRef = useRef(0);
  const mountedRef = useRef(false);
  const inFlightRef = useRef(false);

  const requestPlan = useCallback(async (planDate) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    const requestId = ++requestIdRef.current;
    setLoading(true);
    setError("");
    setPlan(null);

    try {
      const { data } = await generateDailyPlan(planDate);
      if (!mountedRef.current || requestId !== requestIdRef.current) return;

      const result = data?.data;
      if (!result || typeof result.summary !== "string" || !Array.isArray(result.plan)) {
        setError("We couldn't generate your plan right now. Your tasks are safe. Please try again.");
        return;
      }
      setPlan(result);
    } catch {
      if (!mountedRef.current || requestId !== requestIdRef.current) return;
      setError("We couldn't generate your plan right now. Your tasks are safe. Please try again.");
    } finally {
      if (mountedRef.current && requestId === requestIdRef.current) {
        inFlightRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestIdRef.current += 1;
    };
  }, []);

  return (
    <div className="ai-page">
      <div className="page-heading ai-heading"><div><span className="eyebrow"><CalendarDays size={14} /> AI WORKSPACE</span><h2>AI Daily Planner</h2><p>Your personalized plan to stay focused and productive.</p></div></div>
      <section className="planner-intro panel">
        <div className="planner-intro-copy">
          <span className="planner-intro-date"><CalendarDays size={15} />Today · {formatDate(todayString())}</span>
          <h3>Plan your day with NOVA</h3>
          <p>NOVA will organize your open tasks into a focused daily plan, with recommendations in the order you should tackle them.</p>
        </div>
        <button className="gradient-button" onClick={() => requestPlan(date)} disabled={loading}>
          <Sparkles size={17} />Generate My Daily Plan
        </button>
      </section>
      <div className="planner-controls panel">
        <label><CalendarDays size={17} /><input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
      </div>
      {error && (
        <div className="alert error planner-error">
          <span>{error}</span>
          <button type="button" className="secondary-button" onClick={() => requestPlan(date)} disabled={loading}>Try Again</button>
        </div>
      )}
      {loading && <div className="loading-page"><span className="spinner" />Generating your daily plan...</div>}
      {!loading && plan && (
        <div className="planner-layout">
          <section className="plan-summary panel"><div className="plan-spark"><Sparkles size={21} /></div><span>DAILY FOCUS</span><h3>{plan.summary}</h3></section>
          <section className="plan-timeline panel">
            <div className="panel-header"><div><h3>Recommended Schedule</h3><p>Ordered by priority and urgency</p></div></div>
            {plan.plan?.length ? plan.plan.map((item) => (
              <div className="timeline-item" key={item.taskId}>
                <div className="timeline-number">{item.recommendedOrder}</div>
                <div className="timeline-card"><div><strong>{item.title}</strong><span>Recommended #{item.recommendedOrder}</span></div><p>{item.reason}</p></div>
              </div>
            )) : <div className="empty-inline">No open tasks to plan for this date.</div>}
          </section>
        </div>
      )}
    </div>
  );
}

export function AIAssistant() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef(null);
  const prompts = ["What should I focus on today?", "Show my overdue tasks", "Help me break down a large task"];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text = input) => {
    const message = text.trim();
    if (!message || loading) return;
    const nextMessages = [...messages, { role: "user", content: message }];
    setMessages(nextMessages); setInput(""); setLoading(true); setError("");
    const history = nextMessages.slice(-10).slice(0, -1).map((item) => ({ role: item.role, content: item.content }));
    try {
      const { data } = await sendChatMessage(message, history);
      setMessages((items) => [...items, { role: "assistant", content: data.data.reply, suggestions: data.data.suggestions || [] }]);
    } catch (err) {
      setError(err.response?.data?.message || "NOVA could not respond");
    } finally { setLoading(false); }
  };

  return (
    <div className="chat-page">
      <div className="chat-header"><div className="nova-avatar"><Sparkles size={20} /></div><div><h2>NOVA – Your AI Task Assistant</h2><p><i />Online · Ready to help</p></div><button onClick={() => { setMessages([]); setError(""); }} aria-label="Clear conversation"><Trash2 size={17} />Clear</button></div>
      <div className="chat-body">
        {messages.length === 0 ? (
          <div className="chat-welcome">
            <div className="chat-welcome-icon"><Sparkles size={28} /></div>
            <h3>How can I help you today?</h3><p>Ask about tasks, priorities, planning, or get help with a new idea.</p>
            <div className="prompt-grid">{prompts.map((prompt) => <button key={prompt} onClick={() => send(prompt)}>{prompt}</button>)}</div>
          </div>
        ) : (
          <div className="messages">
            {messages.map((message, index) => (
              <div key={index} className={`message-row ${message.role}`}>
                {message.role === "assistant" && <div className="message-avatar"><Sparkles size={15} /></div>}
                <div>
                  <div className={`message-bubble${message.role === "assistant" ? " assistant-message" : ""}`}>
                    {message.role === "assistant"
                      ? <ReactMarkdown remarkPlugins={[remarkBreaks]}>{message.content}</ReactMarkdown>
                      : message.content}
                  </div>
                  {message.suggestions?.length > 0 && <div className="message-suggestions">{message.suggestions.map((suggestion) => <button key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>)}</div>}
                </div>
              </div>
            ))}
            {loading && <div className="message-row assistant"><div className="message-avatar"><Sparkles size={15} /></div><div className="typing"><i /><i /><i /></div></div>}
            {error && <div className="alert error">{error}</div>}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
      <form className="chat-input" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask NOVA anything..." maxLength={2000} />
        <button disabled={loading || !input.trim()} aria-label="Send message"><Send size={18} /></button>
      </form>
    </div>
  );
}
