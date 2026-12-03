import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Plus, Search, SlidersHorizontal, Pencil, Trash2, CalendarDays, X } from "lucide-react";
import { getTasks, createTask, updateTask, deleteTask } from "../services/taskApi";

const emptyForm = { title: "", description: "", priority: "Medium", status: "Pending", dueDate: "" };

export default function MyTasks() {
  const [searchParams] = useSearchParams();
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
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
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
        setNotice("Task updated successfully");
      } else {
        await createTask(payload);
        setNotice("Task created successfully");
      }
      setModal(false);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save task");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await deleteTask(task._id);
      setNotice("Task deleted successfully");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete task");
    }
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
        <button className="primary-button" onClick={openCreate}><Plus size={18} />Create Task</button>
      </div>
      {notice && <div className="alert success" onAnimationEnd={() => setNotice("")}>{notice}</div>}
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
      {loading ? <div className="loading-page"><span className="spinner" />Loading tasks...</div> : (
        <div className="task-table panel">
          <div className="task-table-head"><span>Task</span><span>Priority</span><span>Status</span><span>Due date</span><span /></div>
          {visibleTasks.map((task) => (
            <div className="task-row" key={task._id}>
              <div className="task-main"><div className={`task-status-dot ${task.status === "Completed" ? "complete" : ""}`} /><div><strong>{task.title}</strong><p>{task.description || "No description"}</p></div></div>
              <div><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span></div>
              <div><span className={`status ${task.status.toLowerCase().replace(" ", "-")}`}>{task.status}</span></div>
              <div className="due-date"><CalendarDays size={15} />{formatDate(task.dueDate)}</div>
              <div className="row-actions"><button onClick={() => openEdit(task)} aria-label="Edit task"><Pencil size={16} /></button><button className="delete" onClick={() => remove(task)} aria-label="Delete task"><Trash2 size={16} /></button></div>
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
                <label>Due date<input type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} /></label>
              </div>
              <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModal(false)}>Cancel</button><button className="primary-button" disabled={saving}>{saving ? "Saving..." : editing ? "Save Changes" : "Create Task"}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
