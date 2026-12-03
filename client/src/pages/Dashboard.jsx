import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Bot, ListTodo, Clock3, LoaderCircle, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { getDashboard, getTasks } from "../services/taskApi";
import { generateDailyPlan } from "../services/aiApi";
import useAuth from "../context/useAuth";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [tasks, setTasks] = useState(null);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [tasksError, setTasksError] = useState("");
  const [planError, setPlanError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const essentialRequestsRef = useRef(null);
  const planRequestRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    if (!essentialRequestsRef.current) {
      essentialRequestsRef.current = Promise.allSettled([getDashboard(), getTasks()]);
    }

    essentialRequestsRef.current.then(([statsResult, tasksResult]) => {
      if (!active) return;

      if (statsResult.status === "fulfilled") {
        const result = statsResult.value.data?.data;
        const fields = ["totalTasks", "pendingTasks", "inProgressTasks", "completedTasks", "overdueTasks"];
        if (result && fields.every((field) => Number.isFinite(result[field]))) {
          setStats(result);
          setStatsError("");
        } else {
          setStats(null);
          setStatsError("Dashboard statistics returned an unexpected response.");
        }
      } else {
        setStats(null);
        setStatsError(getErrorMessage(statsResult.reason, "Could not load dashboard statistics."));
      }

      if (tasksResult.status === "fulfilled") {
        const result = tasksResult.value.data?.data;
        if (Array.isArray(result)) {
          setTasks(result);
          setTasksError("");
        } else {
          setTasks(null);
          setTasksError("Tasks returned an unexpected response.");
        }
      } else {
        setTasks(null);
        setTasksError(getErrorMessage(tasksResult.reason, "Could not load your recent tasks."));
      }

      setLoading(false);
    });

    if (!planRequestRef.current) {
      planRequestRef.current = generateDailyPlan(getLocalDate());
    }

    planRequestRef.current
      .then(({ data }) => {
        if (!active) return;
        const result = data?.data;
        if (result && typeof result.summary === "string" && Array.isArray(result.plan)) {
          setPlan(result);
          setPlanError("");
        } else {
          setPlan(null);
          setPlanError("The daily plan returned an unexpected response.");
        }
      })
      .catch((error) => {
        if (!active) return;
        setPlan(null);
        setPlanError(getErrorMessage(error, "Could not load the AI daily plan."));
      });

    return () => {
      active = false;
    };
  }, [retryCount]);

  const retry = () => {
    essentialRequestsRef.current = null;
    planRequestRef.current = null;
    setStats(null);
    setTasks(null);
    setPlan(null);
    setStatsError("");
    setTasksError("");
    setPlanError("");
    setLoading(true);
    setRetryCount((count) => count + 1);
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const total = stats?.totalTasks;
  const completed = stats?.completedTasks;
  const percentage = total === undefined || completed === undefined
    ? null
    : total ? Math.round((completed / total) * 100) : 0;

  const cards = [
    { label: "Total Tasks", value: total ?? "—", icon: ListTodo, color: "violet", filter: "all" },
    { label: "Pending", value: stats?.pendingTasks ?? "—", icon: Clock3, color: "amber", filter: "Pending" },
    { label: "In Progress", value: stats?.inProgressTasks ?? "—", icon: LoaderCircle, color: "blue", filter: "In Progress" },
    { label: "Completed", value: completed ?? "—", icon: CheckCircle2, color: "green", filter: "Completed" },
    { label: "Overdue", value: stats?.overdueTasks ?? "—", icon: AlertTriangle, color: "red", filter: "overdue" }
  ];

  if (loading) return <div className="loading-page"><span className="spinner" />Loading dashboard...</div>;

  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div><h2>{greeting}, {user?.name?.split(" ")[0]}!</h2><p>Here's an overview of your productivity today.</p></div>
        <button className="primary-button" onClick={() => navigate("/tasks?action=create")}><Plus size={18} />Create Task</button>
      </div>
      {(statsError || tasksError) && (
        <div className="alert error dashboard-error">
          <span>{[statsError, tasksError].filter(Boolean).join(" ")}</span>
          <button className="secondary-button" onClick={retry}>Retry</button>
        </div>
      )}
      <div className="kpi-grid">
        {cards.map(({ label, value, icon: Icon, color, filter }) => (
          <button key={label} className="kpi-card" onClick={() => navigate(`/tasks?filter=${encodeURIComponent(filter)}`)}>
            <div className={`kpi-icon ${color}`}><Icon size={21} /></div>
            <div><span>{label}</span><strong>{value}</strong></div>
            <ArrowRight className="kpi-arrow" size={16} />
          </button>
        ))}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header"><div><h3>Task Analytics</h3><p>Overall completion</p></div></div>
          <div className="progress-content">
            <div className="progress-ring" style={{ "--progress": `${percentage * 3.6}deg` }}>
              <div><strong>{percentage === null ? "—" : `${percentage}%`}</strong><span>Complete</span></div>
            </div>
            <div className="progress-legend">
              <div><i className="legend-complete" /><span>Completed</span><strong>{completed ?? "—"}</strong></div>
              <div><i className="legend-remaining" /><span>Remaining</span><strong>{total === undefined || completed === undefined ? "—" : total - completed}</strong></div>
            </div>
          </div>
        </section>
        <section className="panel recent-panel">
          <div className="panel-header"><div><h3>Recent Tasks</h3><p>Your latest activity</p></div><button onClick={() => navigate("/tasks")}>View All</button></div>
          <div className="recent-list">
            {tasks?.slice(0, 5).map((task) => (
              <button className="recent-task" key={task._id} onClick={() => navigate("/tasks")}>
                <div className="task-check">{task.status === "Completed" && <CheckCircle2 size={15} />}</div>
                <div><strong>{task.title}</strong><span>{task.status}</span></div>
                <span className={`priority ${task.priority?.toLowerCase()}`}>{task.priority}</span>
              </button>
            ))}
            {tasksError && <div className="empty-inline">{tasksError}</div>}
            {tasks?.length === 0 && <div className="empty-inline">No tasks yet. Create your first task.</div>}
          </div>
        </section>
      </div>
      <section className="ai-preview panel">
        <div className="ai-preview-icon"><SparkIcon /></div>
        <div className="ai-preview-copy">
          <span>AI DAILY PLAN</span>
          <h3>{plan?.summary || (planError ? "AI Daily Plan is temporarily unavailable." : "Get an AI-powered plan for your day.")}</h3>
          {plan?.plan?.length > 0 && <p>{plan.plan.length} recommended tasks · {plan.plan[0]?.title}</p>}
        </div>
        <button className="secondary-button" onClick={() => navigate("/ai/planner")}>Open Daily Planner<ArrowRight size={16} /></button>
      </section>
      <button className="nova-fab" onClick={() => navigate("/ai/nova")} aria-label="Open NOVA"><Bot size={22} /><span>NOVA</span></button>
    </div>
  );
}

function getErrorMessage(error, fallback) {
  return error?.response?.data?.message || error?.message || fallback;
}

function getLocalDate() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function SparkIcon() {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M12 2l1.8 5.2L19 9l-5.2 1.8L12 16l-1.8-5.2L5 9l5.2-1.8L12 2z" fill="currentColor"/><path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15z" fill="currentColor"/></svg>;
}
