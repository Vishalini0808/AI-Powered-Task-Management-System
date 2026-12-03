
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCircle2, AlertTriangle, CalendarDays } from "lucide-react";
import { getTasks } from "../../services/taskApi";

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

const getLocalDate = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
};

const dueDay = (task) =>
  typeof task.dueDate === "string" ? task.dueDate.slice(0, 10) : "";

const formatDue = (task) =>
  new Date(task.dueDate).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC"
  });

export default function NotificationBell({ buttonClassName = "icon-button" }) {
  const [tasks, setTasks] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  const wrapRef = useRef(null);
  const navigate = useNavigate();

  const loadTasks = useCallback(async () => {
    setLoading(true);

    try {
      const { data } = await getTasks();
      const result = data?.data;

      if (!Array.isArray(result)) {
        throw new Error("Unexpected notification response.");
      }

      setTasks(result);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Could not load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // Load notifications when the component mounts.
  useEffect(() => {
    let active = true;

    const fetchTasks = async () => {
      try {
        const { data } = await getTasks();
        if (!active) return;

        if (!Array.isArray(data?.data)) {
          throw new Error("Unexpected notification response.");
        }

        setTasks(data.data);
        setError("");
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
          err.message ||
          "Could not load notifications."
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTasks();

    return () => {
      active = false;
    };
  }, []);

  // Refresh when tasks are created, updated or deleted.
  useEffect(() => {
    let timer;

    const onTasksChanged = () => {
      clearTimeout(timer);
      timer = setTimeout(loadTasks, 250);
    };

    window.addEventListener("tasks:changed", onTasksChanged);

    return () => {
      clearTimeout(timer);
      window.removeEventListener("tasks:changed", onTasksChanged);
    };
  }, [loadTasks]);

  // Close dropdown on outside click or Escape.
  useEffect(() => {
    if (!open) return;

    const onPointerDown = (event) => {
      if (!wrapRef.current?.contains(event.target)) {
        setOpen(false);
      }
    };

    const onKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  // Recalculate using the current local date.
  const today = getLocalDate();

  const overdue = useMemo(
    () =>
      (tasks || [])
        .filter(
          (task) =>
            dueDay(task) &&
            task.status !== "Completed" &&
            dueDay(task) < today
        )
        .sort(
          (a, b) =>
            dueDay(a).localeCompare(dueDay(b)) ||
            (PRIORITY_ORDER[a.priority] ?? 3) -
              (PRIORITY_ORDER[b.priority] ?? 3)
        ),
    [tasks, today]
  );

  const count = overdue.length;
  const badge = count > 99 ? "99+" : String(count);

  const openTasksPage = () => {
    setOpen(false);
    navigate("/tasks?filter=overdue");
  };

  const retry = () => {
    loadTasks();
  };

  return (
    <div className="notification-wrap" ref={wrapRef}>
      <button
        type="button"
        className={`${buttonClassName} notification-button`}
        onClick={() => setOpen((value) => !value)}
        aria-label={count ? `Notifications, ${count} overdue` : "Notifications"}
        aria-haspopup="true"
        aria-expanded={open}
      >
        <Bell size={19} />
        {count > 0 && (
          <span className="notification-badge">{badge}</span>
        )}
      </button>

      {open && (
        <div className="notification-panel" role="dialog" aria-label="Notifications">
          <div className="notification-head">
            <h3>Notifications</h3>
            <span className="notification-count">{count} overdue</span>
          </div>

          <div className="notification-list">
            {loading && (
              <div className="notification-state">
                Loading notifications...
              </div>
            )}

            {!loading && error && (
              <div className="notification-state notification-error">
                <span>{error}</span>
                <button
                  type="button"
                  className="text-button"
                  onClick={retry}
                >
                  Retry
                </button>
              </div>
            )}

            {!loading && !error && tasks && count === 0 && (
              <div className="notification-empty">
                <CheckCircle2 size={32} />
                <strong>You're all caught up!</strong>
                <span>No overdue tasks at the moment.</span>
              </div>
            )}

            {!loading && overdue.map((task) => (
              <button
                type="button"
                key={task._id}
                className="notification-item"
                onClick={openTasksPage}
              >
                <span className="notification-icon">
                  <AlertTriangle size={16} />
                </span>

                <span className="notification-body">
                  <strong>{task.title}</strong>
                  <span className="notification-meta">
                    <CalendarDays size={13} />
                    Due {formatDue(task)}
                  </span>
                </span>

                <span className="notification-tags">
                  <span className={`priority ${task.priority?.toLowerCase()}`}>
                    {task.priority}
                  </span>
                  <span className="overdue-pill">Overdue</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
