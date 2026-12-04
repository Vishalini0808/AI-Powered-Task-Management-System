import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Bot, ListTodo, Clock3, LoaderCircle, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { getDashboard, getTasks } from "../services/taskApi";
import { generateDailyPlan } from "../services/aiApi";
import useAuth from "../context/useAuth";

const STATS_FIELDS = ["totalTasks", "pendingTasks", "inProgressTasks", "completedTasks", "overdueTasks"];
const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SKELETON_VALUES = [55, 80, 40, 65, 30, 50, 20];

export default function Dashboard() {
  // Each section owns its data, loading flag, error and retry counter,
  // so one slow/failed request never blocks the others.
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [statsRetry, setStatsRetry] = useState(0);

  const [tasks, setTasks] = useState(null);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState("");
  const [tasksRetry, setTasksRetry] = useState(0);

  const [plan, setPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(true);
  const [planError, setPlanError] = useState("");
  const [planRetry, setPlanRetry] = useState(0);

  const statsRequestRef = useRef(null);
  const tasksRequestRef = useRef(null);
  const planRequestRef = useRef(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  // Stats (KPI cards + donut)
  useEffect(() => {
    let active = true;
    if (!statsRequestRef.current) statsRequestRef.current = getDashboard();

    statsRequestRef.current
      .then((response) => {
        if (!active) return;
        const result = response.data?.data;
        if (result && STATS_FIELDS.every((field) => Number.isFinite(result[field]))) {
          setStats(result);
          setStatsError("");
        } else {
          setStats(null);
          setStatsError("Dashboard statistics returned an unexpected response.");
        }
      })
      .catch((error) => {
        if (!active) return;
        setStats(null);
        setStatsError(getErrorMessage(error, "Could not load dashboard statistics."));
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [statsRetry]);

  // Tasks (Recent Tasks + Daily Task Completion)
  useEffect(() => {
    let active = true;
    if (!tasksRequestRef.current) tasksRequestRef.current = getTasks();

    tasksRequestRef.current
      .then((response) => {
        if (!active) return;
        const result = response.data?.data;
        if (Array.isArray(result)) {
          setTasks(result);
          setTasksError("");
        } else {
          setTasks(null);
          setTasksError("Tasks returned an unexpected response.");
        }
      })
      .catch((error) => {
        if (!active) return;
        setTasks(null);
        setTasksError(getErrorMessage(error, "Could not load your recent tasks."));
      })
      .finally(() => {
        if (active) setTasksLoading(false);
      });

    return () => {
      active = false;
    };
  }, [tasksRetry]);

  // AI daily plan
  useEffect(() => {
    let active = true;
    if (!planRequestRef.current) planRequestRef.current = generateDailyPlan(getLocalDate());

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
      })
      .finally(() => {
        if (active) setPlanLoading(false);
      });

    return () => {
      active = false;
    };
  }, [planRetry]);

  // Per-section retry: only the affected request is re-run.
  const retryStats = () => {
    statsRequestRef.current = null;
    setStats(null);
    setStatsError("");
    setStatsLoading(true);
    setStatsRetry((count) => count + 1);
  };

  const retryTasks = () => {
    tasksRequestRef.current = null;
    setTasks(null);
    setTasksError("");
    setTasksLoading(true);
    setTasksRetry((count) => count + 1);
  };

  const retryPlan = () => {
    planRequestRef.current = null;
    setPlan(null);
    setPlanError("");
    setPlanLoading(true);
    setPlanRetry((count) => count + 1);
  };

  const weeklyData = useMemo(() => (tasks ? buildWeeklyAnalytics(tasks) : null), [tasks]);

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

  // The page layout renders immediately; only the sections below show skeletons.
  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div><h2>{greeting}, {user?.name?.split(" ")[0]}!</h2><p>Here's an overview of your productivity today.</p></div>
        <button className="primary-button" onClick={() => navigate("/tasks?action=create")}><Plus size={18} />Create Task</button>
      </div>

      {statsError && <SectionError message={statsError} onRetry={retryStats} className="dashboard-error" />}

      <div className="kpi-grid" aria-busy={statsLoading}>
        {cards.map(({ label, value, icon: Icon, color, filter }) =>
          statsLoading ? (
            <div key={label} className="kpi-card pointer-events-none cursor-default" aria-hidden="true">
              <div className={`kpi-icon ${color}`}><Icon size={21} /></div>
              <div><span>{label}</span><strong><Skeleton className="mt-0.5 h-[26px] w-11" /></strong></div>
              <ArrowRight className="kpi-arrow" size={16} />
            </div>
          ) : (
            <button key={label} className="kpi-card" onClick={() => navigate(`/tasks?filter=${encodeURIComponent(filter)}`)}>
              <div className={`kpi-icon ${color}`}><Icon size={21} /></div>
              <div><span>{label}</span><strong>{value}</strong></div>
              <ArrowRight className="kpi-arrow" size={16} />
            </button>
          )
        )}
      </div>

      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-header"><div><h3>Task Analytics</h3><p>Overall completion</p></div></div>
          <div className="progress-content" aria-busy={statsLoading}>
            {statsLoading ? (
              <>
                <div
                  className="progress-ring animate-pulse motion-reduce:animate-none"
                  style={{ background: "rgba(148,163,184,0.25)" }}
                  aria-hidden="true"
                >
                  <div />
                </div>
                <div className="progress-legend" aria-hidden="true">
                  <div><i className="legend-complete" /><span>Completed</span><strong><Skeleton className="inline-block h-4 w-7 align-middle" /></strong></div>
                  <div><i className="legend-remaining" /><span>Remaining</span><strong><Skeleton className="inline-block h-4 w-7 align-middle" /></strong></div>
                </div>
              </>
            ) : (
              <>
                <div className="progress-ring" style={{ "--progress": `${percentage * 3.6}deg` }}>
                  <div><strong>{percentage === null ? "—" : `${percentage}%`}</strong><span>Complete</span></div>
                </div>
                <div className="progress-legend">
                  <div><i className="legend-complete" /><span>Completed</span><strong>{completed ?? "—"}</strong></div>
                  <div><i className="legend-remaining" /><span>Remaining</span><strong>{total === undefined || completed === undefined ? "—" : total - completed}</strong></div>
                </div>
              </>
            )}
          </div>
        </section>

        <section className="panel recent-panel">
          <div className="panel-header"><div><h3>Recent Tasks</h3><p>Your latest activity</p></div><button onClick={() => navigate("/tasks")}>View All</button></div>
          <div className="recent-list" aria-busy={tasksLoading}>
            {tasksLoading && Array.from({ length: 5 }, (_, index) => (
              <div className="recent-task pointer-events-none cursor-default" key={index} aria-hidden="true">
                <div className="task-check"><Skeleton className="h-[15px] w-[15px] rounded-full" /></div>
                <div>
                  <Skeleton className="mb-1.5 h-3.5 w-[70%]" />
                  <Skeleton className="h-[11px] w-[35%]" />
                </div>
                <Skeleton className="h-[22px] w-[52px] rounded-full" />
              </div>
            ))}
            {!tasksLoading && tasks?.slice(0, 5).map((task) => (
              <button className="recent-task" key={task._id} onClick={() => navigate("/tasks")}>
                <div className="task-check">{task.status === "Completed" && <CheckCircle2 size={15} />}</div>
                <div><strong>{task.title}</strong><span>{task.status}</span></div>
                <span className={`priority ${task.priority?.toLowerCase()}`}>{task.priority}</span>
              </button>
            ))}
            {!tasksLoading && tasksError && <SectionError message={tasksError} onRetry={retryTasks} inline />}
            {!tasksLoading && tasks?.length === 0 && <div className="empty-inline">No tasks yet. Create your first task.</div>}
          </div>
        </section>
      </div>

      <hr className="my-2 border-slate-400/35" />

      <section className="panel daily-completion w-full" aria-busy={tasksLoading}>
        <div className="panel-header">
          <div>
            <h3>Daily Task Completion</h3>
            <p>
              {weeklyData
                ? `${weeklyData.reduce((sum, day) => sum + day.completed, 0)} completed this week`
                : "Tasks completed each day this week"}
            </p>
          </div>
        </div>
        {tasksLoading ? (
          <DailyCompletionSkeleton />
        ) : tasksError ? (
          <SectionError message={tasksError} onRetry={retryTasks} inline />
        ) : weeklyData ? (
          <DailyCompletionChart days={weeklyData} />
        ) : null}
      </section>

      <section className="ai-preview panel" aria-busy={planLoading}>
        <div className="ai-preview-icon"><SparkIcon /></div>
        <div className="ai-preview-copy">
          <span>AI DAILY PLAN</span>
          {planLoading ? (
            <>
              <Skeleton className="mb-2.5 mt-1 h-[22px] w-[min(420px,80%)]" />
              <Skeleton className="h-3.5 w-[min(260px,55%)]" />
            </>
          ) : (
            <>
              <h3>{plan?.summary || (planError ? "AI Daily Plan is temporarily unavailable." : "Get an AI-powered plan for your day.")}</h3>
              {plan?.plan?.length > 0 && <p>{plan.plan.length} recommended tasks · {plan.plan[0]?.title}</p>}
              {planError && (
                <p className="text-[13px]">
                  {planError}{" "}
                  <button
                    type="button"
                    className="cursor-pointer border-0 bg-transparent p-0 font-semibold text-violet-600 underline"
                    onClick={retryPlan}
                  >
                    Retry
                  </button>
                </p>
              )}
            </>
          )}
        </div>
        <button className="secondary-button" onClick={() => navigate("/ai/planner")}>Open Daily Planner<ArrowRight size={16} /></button>
      </section>

      <button className="nova-fab" onClick={() => navigate("/ai/nova")} aria-label="Open NOVA"><Bot size={22} /><span>NOVA</span></button>
    </div>
  );
}

/* ---------- Loading / error building blocks ---------- */

function Skeleton({ className = "", style }) {
  const radius = /\brounded/.test(className) ? "" : "rounded-lg";
  return (
    <span
      className={`block animate-pulse bg-slate-400/25 motion-reduce:animate-none ${radius} ${className}`}
      style={style}
      aria-hidden="true"
    />
  );
}

function SectionError({ message, onRetry, className = "", inline = false }) {
  return (
    <div
      className={`${inline ? "empty-inline" : "alert error"} flex flex-wrap items-center justify-between gap-3 ${className}`}
      role="alert"
    >
      <span>{message}</span>
      <button type="button" className="secondary-button" onClick={onRetry}>Retry</button>
    </div>
  );
}

/* ---------- Daily Task Completion graph (line + area) ---------- */

// Fixed plot height so the skeleton and the real graph occupy identical space (no layout shift).
const PLOT = "relative h-[150px] w-full sm:h-[200px]";

// SVG space is 700 x 100: one 100-wide slot per day. y leaves headroom for the count labels.
const pointX = (index) => index * 100 + 50;
const pointY = (value, max) => 90 - (value / max) * 70;

function GraphLines({ values, max, muted = false }) {
  const points = values.map((value, index) => `${pointX(index)},${pointY(value, max)}`).join(" ");
  const area = `${pointX(0)},90 ${points} ${pointX(values.length - 1)},90`;
  return (
    <svg
      viewBox="0 0 700 100"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
    >
      {[20, 55, 90].map((y) => (
        <line key={y} x1="0" x2="700" y1={y} y2={y} className="stroke-slate-400/30" strokeWidth="1" vectorEffect="non-scaling-stroke" />
      ))}
      <polygon points={area} className={muted ? "fill-slate-400/10" : "fill-violet-600/10"} />
      <polyline
        points={points}
        fill="none"
        className={muted ? "stroke-slate-400/40" : "stroke-violet-600"}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function DailyCompletionSkeleton() {
  return (
    <div aria-hidden="true">
      <div className={`${PLOT} animate-pulse motion-reduce:animate-none`}>
        <GraphLines values={SKELETON_VALUES} max={100} muted />
      </div>
      <div className="mt-2 grid grid-cols-7">
        {DAY_NAMES.map((name) => (
          <div className="flex flex-col items-center gap-2" key={name}>
            <Skeleton className="h-3.5 w-7" />
            <Skeleton className="h-[22px] w-11 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

function DailyCompletionChart({ days }) {
  const max = Math.max(1, ...days.map((day) => day.completed));
  const todayKey = toDateKey(new Date());

  return (
    <>
      <div role="list" aria-label="Tasks completed per day, Monday to Sunday">
        <div className={PLOT}>
          <GraphLines values={days.map((day) => day.completed)} max={max} />

          {days.map((day, index) => {
            const isToday = day.key === todayKey;
            const y = pointY(day.completed, max);
            const percentText = day.percentage === null ? "No tasks due" : `${day.percentage}% of ${day.due} due`;
            const tooltipAlign = index === 0 ? "left-0" : index === days.length - 1 ? "right-0" : "left-1/2 -translate-x-1/2";
            return (
              <div
                key={day.key}
                role="listitem"
                tabIndex={0}
                aria-label={`${day.full}: ${day.completed} completed, ${percentText}`}
                className="group absolute top-0 h-full w-[calc(100%/7)] rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                style={{ left: `${(index / days.length) * 100}%` }}
              >
                {/* Hover / focus guide line */}
                <div className="absolute inset-y-0 left-1/2 hidden w-px bg-slate-400/40 group-hover:block group-focus-visible:block" />

                <span
                  className="absolute left-1/2 -mt-2 -translate-x-1/2 -translate-y-full text-sm font-bold leading-none"
                  style={{ top: `${y}%` }}
                >
                  {day.completed}
                </span>
                <span
                  className={`absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-violet-600 dark:border-slate-900 ${isToday ? "ring-4 ring-violet-600/25" : ""}`}
                  style={{ top: `${y}%` }}
                />

                {/* Tooltip */}
                <div
                  role="tooltip"
                  className={`pointer-events-none absolute top-0 z-10 hidden flex-col gap-0.5 whitespace-nowrap rounded-lg bg-slate-800 px-2.5 py-2 text-xs text-white group-hover:flex group-focus-visible:flex ${tooltipAlign}`}
                >
                  <strong>{day.full}</strong>
                  <span>{day.completed} completed</span>
                  <span>{percentText}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 grid grid-cols-7">
        {days.map((day) => (
          <div key={day.key} className="flex flex-col items-center gap-2">
            <span className={`text-[13px] font-semibold ${day.key === todayKey ? "text-violet-600" : ""}`}>{day.label}</span>
            <span
              className={`rounded-full px-1 py-0.5 text-center text-[11px] font-semibold sm:min-w-11 sm:px-2 sm:py-[3px] sm:text-xs ${
                day.percentage === null ? "bg-slate-400/20 text-slate-500" : "bg-violet-600/10 text-violet-600"
              }`}
            >
              {day.percentage === null ? "—" : `${day.percentage}%`}
            </span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        The line shows tasks completed on each day. The percentage is the share of tasks due that day that are completed; “—” means nothing was due.
      </p>
    </>
  );
}

/**
 * Builds Monday–Sunday data for the current week from the tasks already fetched.
 * - completed: tasks whose completion date falls on that day
 * - due / dueCompleted: tasks due on that day, and how many of those are completed
 * - percentage: dueCompleted / due (null when no tasks are due)
 */
function buildWeeklyAnalytics(tasks) {
  const today = new Date();
  const mondayOffset = (today.getDay() + 6) % 7;

  const days = DAY_NAMES.map((full, index) => {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset + index);
    return { key: toDateKey(date), full, label: full.slice(0, 3), completed: 0, due: 0, dueCompleted: 0 };
  });
  const byKey = Object.fromEntries(days.map((day) => [day.key, day]));

  tasks.forEach((task) => {
    const isCompleted = task.status === "Completed";
    const dueKey = toDateKey(task.dueDate);
    const doneKey = isCompleted ? toDateKey(task.completedAt || task.updatedAt) : null;

    if (dueKey && byKey[dueKey]) {
      byKey[dueKey].due += 1;
      if (isCompleted) byKey[dueKey].dueCompleted += 1;
    }
    if (doneKey && byKey[doneKey]) byKey[doneKey].completed += 1;
  });

  return days.map((day) => ({
    ...day,
    percentage: day.due ? Math.round((day.dueCompleted / day.due) * 100) : null
  }));
}

function toDateKey(value) {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

/* ---------- Existing helpers (unchanged) ---------- */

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
