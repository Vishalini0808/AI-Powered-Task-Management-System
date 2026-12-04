import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Plus, Search, SlidersHorizontal, Pencil, Trash2, CalendarDays, X, AlertTriangle, RefreshCw, Play, CheckCircle2, RotateCcw } from "lucide-react";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskApi";

const emptyForm = { title: "", description: "", priority: "Medium", status: "Pending", dueDate: "" };

// Quick status action: what the button does for each current status
const nextStep = {
  Pending: { status: "In Progress", label: "Start Task", Icon: Play, color: "text-sky-400 hover:border-sky-400/30 hover:bg-sky-500/15 hover:text-sky-300" },
  "In Progress": { status: "Completed", label: "Complete Task", Icon: CheckCircle2, color: "text-emerald-400 hover:border-emerald-400/30 hover:bg-emerald-500/15 hover:text-emerald-300" },
  Completed: { status: "Pending", label: "Reopen Task", Icon: RotateCcw, color: "text-amber-400 hover:border-amber-400/30 hover:bg-amber-500/15 hover:text-amber-300" }
};

// Shared look for the three row action buttons (size/border/background are set once on the parent below)
const actionBtn = "group relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 disabled:cursor-not-allowed disabled:opacity-50";
// Tooltip: fades and slides in on hover/keyboard focus
const actionTip = "pointer-events-none absolute bottom-full z-20 mb-2 translate-y-1 whitespace-nowrap rounded-md border border-white/10 bg-slate-900 px-2 py-1 text-xs font-medium text-slate-100 opacity-0 shadow-lg transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100";

export default function MyTasks() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const initialFilter = searchParams.get("filter");
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(initialFilter === "overdue" ? "overdue" : initialFilter || "all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sort, setSort] = useState("newest");
  const [modal, setModal] = useState(location.search.includes("action=create"));
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  // Stored as an object: every call creates a new object, so the timer restarts even for repeated text
  const [notice, setNotice] = useState(null);

  const showNotice = (text) => setNotice({ text });
  const clearNotice = () => setNotice(null);

  // Hide the success message after 3 seconds
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);
  const [saving, setSaving] = useState(false);

  // Delete confirmation state
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [statusUpdating, setStatusUpdating] = useState(null); // id of task being updated

  // Move a task to its next status straight from the row
  const quickStatus = async (task) => {
    const step = nextStep[task.status];
    if (!step) return;
    setStatusUpdating(task._id);
    setError("");
    const previous = tasks;
    // Update the UI immediately, roll back if the request fails
    setTasks((list) => list.map((t) => (t._id === task._id ? { ...t, status: step.status } : t)));
    try {
      await updateTask(task._id, {
        title: task.title,
        description: task.description || "",
        priority: task.priority,
        dueDate: task.dueDate || undefined,
        status: step.status
      });
      showNotice(step.status === "Completed" ? "Task completed" : `Task moved to ${step.status}`);
    } catch (err) {
      setTasks(previous);
      setError(err.response?.data?.message || "Could not update status");
    } finally {
      setStatusUpdating(null);
    }
  };

  // Reload tasks in place (keeps the table visible while fetching)
  const refresh = async () => {
    setRefreshing(true);
    setError("");
    clearNotice();
    try {
      const { data } = await getTasks();
      setTasks(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not refresh tasks");
    } finally {
      setRefreshing(false);
    }
  };

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await getTasks();
      setTasks(data.data);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load tasks");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    getTasks()
      .then(({ data }) => { if (active) setTasks(data.data); })
      .catch((err) => { if (active) setError(err.response?.data?.message || "Could not load tasks"); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  // Close the delete modal with Escape
  useEffect(() => {
    if (!taskToDelete) return;
    const onKey = (e) => { if (e.key === "Escape" && !deleting) setTaskToDelete(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [taskToDelete, deleting]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setModal(true);
  };

  const openEdit = (task) => {
    setEditing(task);
    setForm({
      title: task.title,
      description: task.description || "",
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : ""
    });
    setError("");
    setModal(true);
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
        dueDate: form.dueDate || undefined
      };
      if (editing) {
        payload.status = form.status;
        await updateTask(editing._id, payload);
        showNotice("Task updated successfully");
      } else {
        await createTask(payload);
        showNotice("Task created successfully");
      }
      setModal(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!taskToDelete) return;
    setDeleting(true);
    setError("");
    try {
      await deleteTask(taskToDelete._id);
      showNotice("Task deleted successfully");
      setTaskToDelete(null);
      await load();
    } catch (err) {
      setTaskToDelete(null);
      setError(err.response?.data?.message || "Could not delete task");
    } finally {
      setDeleting(false);
    }
  };

  // Clear Filters: reset search, status and priority (sort order is not a filter and is left alone).
  // Also drops ?filter= from the URL so a reload doesn't bring the old status filter back.
  const hasActiveFilters = search.trim() !== "" || statusFilter !== "all" || priorityFilter !== "all";
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setPriorityFilter("all");
    if (searchParams.has("filter")) {
      const next = new URLSearchParams(searchParams);
      next.delete("filter");
      setSearchParams(next, { replace: true });
    }
  };

  // Native date pickers only open from the small icon in some browsers; let the whole field open it
  const openDatePicker = (event) => {
    try { event.currentTarget.showPicker?.(); } catch { /* picker already open or not supported */ }
  };

  const visibleTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const filtered = tasks.filter((task) => {
      const matchesSearch = task.title.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === "all"
        || (statusFilter === "overdue"
          ? task.status !== "Completed" && task.dueDate && new Date(task.dueDate) < today
          : task.status === statusFilter);
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    });
    return [...filtered].sort((a, b) => sort === "title"
      ? a.title.localeCompare(b.title)
      : sort === "due"
        ? (new Date(a.dueDate || "9999-12-31") - new Date(b.dueDate || "9999-12-31"))
        : new Date(b.createdAt) - new Date(a.createdAt));
  }, [tasks, search, statusFilter, priorityFilter, sort]);

  const formatDate = (date) => date ? new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(date)) : "No due date";

  return (
    <div className="tasks-page">
      <div className="page-heading">
        <div><h2>My Tasks</h2><p>Manage, prioritize and complete your work.</p></div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={refresh}
            disabled={refreshing || loading}
            aria-label="Refresh tasks"
            title="Refresh tasks"
            className="flex h-10 items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            <span className="hidden sm:inline">{refreshing ? "Refreshing..." : "Refresh"}</span>
          </button>
          <button className="primary-button" onClick={openCreate}><Plus size={18} />Create Task</button>
        </div>
      </div>
      {notice && (
        <div className="alert success flex items-center justify-between gap-3">
          <span>{notice.text}</span>
          <button type="button" onClick={clearNotice} aria-label="Dismiss message" className="shrink-0 rounded p-0.5 opacity-70 transition hover:opacity-100">
            <X size={16} />
          </button>
        </div>
      )}
      {error && !modal && <div className="alert error">{error}</div>}
      <div className="task-toolbar">
        <div className="search-box"><Search size={17} /><input placeholder="Search tasks..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">All statuses</option><option>Pending</option><option>In Progress</option><option>Completed</option><option value="overdue">Overdue</option>
        </select>
        <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
          <option value="all">All priorities</option><option>High</option><option>Medium</option><option>Low</option>
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort tasks">
          <option value="newest">Newest first</option><option value="title">Title A-Z</option><option value="due">Due date</option>
        </select>
      </div>

      {/* Result count + Clear Filters (kept outside .task-toolbar so its grid layout is untouched) */}
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3 text-sm text-slate-400">
        <span aria-live="polite">
          {!loading && `Showing ${visibleTasks.length} of ${tasks.length} ${tasks.length === 1 ? "task" : "tasks"}`}
        </span>
        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasActiveFilters}
          className="flex h-9 items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400/60 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={15} />Clear Filters
        </button>
      </div>

      {loading ? <div className="loading-page"><span className="spinner" />Loading tasks...</div> : (
        <div className="task-table panel">
          <div className="task-table-head"><span>Task</span><span>Priority</span><span>Status</span><span>Due date</span><span /></div>
          {visibleTasks.map((task) => (
            <div className="task-row" key={task._id}>
              <div className="task-main min-w-0 pr-4">
                <div className={`task-status-dot shrink-0 ${task.status === "Completed" ? "complete" : ""}`} />
                <div className="min-w-0 flex-1">
                  <strong className="block truncate" title={task.title}>{task.title}</strong>
                  {/* Up to 2 wrapped lines, then an ellipsis. !whitespace-normal overrides any nowrap from the shared stylesheet. */}
                  <p className="line-clamp-2 break-words !whitespace-normal leading-snug" title={task.description || ""}>
                    {task.description || "No description"}
                  </p>
                </div>
              </div>
              <div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div>
              <div><span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span></div>
              <div className="due-date"><CalendarDays size={15} />{formatDate(task.dueDate)}</div>
              <div className="row-actions flex items-center justify-end gap-2 [&>button]:flex [&>button]:h-9 [&>button]:w-9 [&>button]:items-center [&>button]:justify-center [&>button]:rounded-lg [&>button]:border [&>button]:border-white/10 [&>button]:bg-white/5 [&>button]:p-2 [&>button]:transition-colors [&>button]:duration-150">
                {nextStep[task.status] && (() => {
                  const { label, Icon, color } = nextStep[task.status];
                  const busy = statusUpdating === task._id;
                  return (
                    <button
                      onClick={() => quickStatus(task)}
                      disabled={busy}
                      aria-label={label}
                      className={`${actionBtn} ${color}`}
                    >
                      <Icon size={18} className={busy ? "animate-pulse" : ""} />
                      <span role="tooltip" className={`${actionTip} left-1/2 -translate-x-1/2`}>{label}</span>
                    </button>
                  );
                })()}
                <button
                  onClick={() => openEdit(task)}
                  aria-label="Edit Task"
                  className={`${actionBtn} text-slate-300 hover:border-violet-400/30 hover:bg-violet-500/15 hover:text-violet-300`}
                >
                  <Pencil size={18} />
                  <span role="tooltip" className={`${actionTip} left-1/2 -translate-x-1/2`}>Edit Task</span>
                </button>
                <button
                  className={`delete ${actionBtn} text-red-400 hover:border-red-400/30 hover:bg-red-500/15 hover:text-red-300`}
                  onClick={() => setTaskToDelete(task)}
                  aria-label="Delete Task"
                >
                  <Trash2 size={18} />
                  {/* Right-aligned so the tooltip never overflows the table edge */}
                  <span role="tooltip" className={`${actionTip} right-0`}>Delete Task</span>
                </button>
              </div>
            </div>
          ))}
          {visibleTasks.length === 0 && <div className="empty-state"><div><SlidersHorizontal size={22} /></div><h3>No tasks found</h3><p>Try changing your filters or create a new task.</p><button className="secondary-button" onClick={openCreate}>Create Task</button></div>}
        </div>
      )}

      {modal && (
        <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setModal(false)}>
          <div className="task-modal">
            <div className="modal-head"><div><h3>{editing ? "Edit Task" : "Create Task"}</h3><p>{editing ? "Update task information" : "Add a new task to your workspace"}</p></div><button onClick={() => setModal(false)}><X size={19} /></button></div>
            {error && <div className="alert error">{error}</div>}
            <form onSubmit={submit}>
              <label>Task title<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to be done?" /></label>
              <label>Description<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add details..." rows={4} /></label>
              <div className="form-grid">
                <label>Priority<select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label>
                {editing && <label>Status<select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label>}
                <label>Due date
                  {/*
                    Root cause of the invisible calendar button: the native picker icon/popup are drawn in the
                    browser's light colour scheme (dark icon) on this dark UI. colorScheme: "dark" (inline, so no
                    stylesheet rule can override it) switches the icon, text and popup to dark-theme colours.
                    The same input is used by Create and Edit, so both stay identical.
                  */}
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    onClick={openDatePicker}
                    style={{ colorScheme: "dark" }}
                    className="cursor-pointer [&::-webkit-calendar-picker-indicator]:!cursor-pointer [&::-webkit-calendar-picker-indicator]:!opacity-100 [&::-webkit-calendar-picker-indicator]:rounded [&::-webkit-calendar-picker-indicator]:p-1"
                  />
                </label>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving..." : editing ? "Save Changes" : "Create Task"}</button></div>
            </form>
          </div>
        </div>
      )}

      {taskToDelete && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => e.target === e.currentTarget && !deleting && setTaskToDelete(null)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-title"
            className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#111B2D] p-6 text-center shadow-[0_20px_70px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-400">
              <AlertTriangle size={22} />
            </div>

            <h3 id="delete-title" className="text-lg font-semibold text-white">
              Delete task?
            </h3>

            <p className="mt-2 break-words text-sm leading-relaxed text-slate-400">
              <span className="font-medium text-slate-200">"{taskToDelete.title}"</span> will be
              permanently removed. This action can't be undone.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setTaskToDelete(null)}
                disabled={deleting}
                className="h-10 flex-1 rounded-lg border border-white/10 bg-white/5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleting}
                autoFocus
                className="h-10 flex-1 rounded-lg bg-red-600 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}