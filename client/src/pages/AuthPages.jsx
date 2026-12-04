import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Sparkles,
  Eye,
  EyeOff,
  ArrowUpRight,
  ArrowRight,
  Clock3,
  Circle,
  Check,
} from "lucide-react";
import useAuth from "../context/useAuth";
import { loginRequest, registerRequest } from "../services/authApi";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, saveSession } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (!isLogin && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const { data } = isLogin
        ? await loginRequest(form.email, form.password)
        : await registerRequest(form.name, form.email, form.password);

      saveSession(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to continue. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="relative min-h-screen bg-[#080D18] text-slate-100 selection:bg-indigo-500/30 lg:h-[100svh] lg:min-h-[700px] lg:overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute -top-48 left-[18%] h-[520px] w-[520px] rounded-full bg-indigo-600/[0.08] blur-[130px]" />
      <div className="pointer-events-none absolute bottom-[-220px] right-[-100px] h-[500px] w-[500px] rounded-full bg-violet-600/[0.07] blur-[140px]" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between px-6 py-4 sm:px-10 lg:px-16">
        <Link to="/login" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-300 ring-1 ring-indigo-400/20">
            <CheckCircle2 size={21} />
          </span>
          <span className="text-lg font-semibold tracking-tight text-white">
            Nexus <span className="text-indigo-400">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 text-xs text-slate-500 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          Your workspace, organized
        </div>
      </header>

      {/* Main composition */}
      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-68px)] max-w-[1440px] grid-cols-1 items-center gap-9 px-6 pb-8 pt-3 sm:px-10 lg:h-[calc(100svh-68px)] lg:min-h-0 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:px-16 lg:pb-5 lg:pt-2">
        {/* Editorial content */}
        <section className="flex flex-col justify-center lg:pr-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-9 bg-indigo-400" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-indigo-300">
              A better way to work
            </span>
          </div>

          <h1 className="max-w-2xl text-[clamp(2.5rem,4.6vw,4.5rem)] font-medium leading-[1.04] tracking-[-0.055em] text-white">
            Make room for
            <br />
            <span className="font-serif italic text-indigo-300">
              meaningful work.
            </span>
          </h1>

          <p className="mt-4 max-w-lg text-sm leading-6 text-slate-400 sm:text-[15px]">
            Bring your tasks, priorities and ideas together. Let Nexus AI help you
            focus on what matters and make every day count.
          </p>

          {/* Product-inspired timeline */}
          <div className="mt-7 max-w-xl border-t border-white/[0.08] pt-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-200">
                  A clearer day starts here
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  A little progress, every day.
                </p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-indigo-400/20 bg-indigo-400/[0.08] text-indigo-300">
                <Sparkles size={16} />
              </div>
            </div>

            <div className="space-y-0">
              <div className="flex gap-4 pb-3">
                <div className="flex flex-col items-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
                    <Check size={14} />
                  </span>
                  <span className="mt-1.5 h-5 w-px bg-white/10" />
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 pt-1">
                  <div>
                    <p className="text-sm font-medium text-slate-200">
                      Complete your priorities
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Turn important goals into action
                    </p>
                  </div>
                  <span className="text-[11px] text-emerald-400">Done</span>
                </div>
              </div>

              <div className="flex gap-4 pb-3">
                <div className="flex flex-col items-center">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full border border-indigo-400/40 bg-indigo-400/10 text-indigo-300">
                    <Clock3 size={14} />
                  </span>
                  <span className="mt-1.5 h-5 w-px bg-white/10" />
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 pt-1">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Stay focused on your work
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Keep your momentum throughout the day
                    </p>
                  </div>
                  <span className="text-[11px] text-indigo-300">In progress</span>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="flex h-7 w-7 items-center justify-center rounded-full border border-white/10 text-slate-600">
                  <Circle size={12} />
                </div>
                <div className="flex flex-1 items-start justify-between gap-3 pt-1">
                  <div>
                    <p className="text-sm font-medium text-slate-400">
                      Make time for what matters
                    </p>
                    <p className="mt-1 text-xs text-slate-600">
                      Progress is built one step at a time
                    </p>
                  </div>
                  <span className="text-[11px] text-slate-600">Upcoming</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-xs text-slate-500">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />
            Plan with clarity. Achieve with confidence.
          </div>
        </section>

        {/* Authentication area */}
        <section className="flex w-full items-center justify-center lg:justify-end">
          <div className={`w-full max-w-[440px] rounded-2xl border border-white/[0.09] bg-[#101827]/90 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-sm ${isLogin ? "p-6 sm:p-7" : "p-5 sm:p-6"}`}>
            <div className={isLogin ? "mb-5" : "mb-3"}>
              <div className={`flex h-9 w-9 items-center justify-center rounded-xl border border-indigo-400/20 bg-indigo-500/10 text-indigo-300 ${isLogin ? "mb-4" : "mb-2.5"}`}>
                {isLogin ? (
                  <ArrowUpRight size={20} />
                ) : (
                  <Sparkles size={19} />
                )}
              </div>

              <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-300">
                {isLogin ? "Welcome back" : "Get started"}
              </p>

              <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
                {isLogin ? "Sign in to Nexus AI" : "Create your account"}
              </h2>

              <p className="mt-1.5 text-sm leading-5 text-slate-400">
                {isLogin
                  ? "Pick up where you left off. Your work is waiting."
                  : "Set up your workspace and start planning smarter."}
              </p>
            </div>

            {error && (
              <div className="mb-4 rounded-lg border border-red-400/20 bg-red-400/[0.07] px-4 py-2.5 text-sm text-red-300">
                {error}
              </div>
            )}

            <form onSubmit={submit} noValidate className={isLogin ? "space-y-3" : "space-y-2"}>
              {!isLogin && (
                <label className="block">
                  <span className={`block text-xs font-medium text-slate-300 ${isLogin ? "mb-1.5" : "mb-1"}`}>
                    Full name
                  </span>
                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="Enter your name"
                    required
                    className={`${isLogin ? "h-11" : "h-10"} w-full rounded-lg border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/10`}
                  />
                </label>
              )}

              <label className="block">
                <span className={`block text-xs font-medium text-slate-300 ${isLogin ? "mb-1.5" : "mb-1"}`}>
                  Email address
                </span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={update}
                  placeholder="you@example.com"
                  required
                  className={`${isLogin ? "h-11" : "h-10"} w-full rounded-lg border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/10`}
                />
              </label>

              <label className="block">
                <span className={`block text-xs font-medium text-slate-300 ${isLogin ? "mb-1.5" : "mb-1"}`}>
                  Password
                </span>
                <div className="relative">
                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={update}
                    placeholder="Enter your password"
                    required
                    className={`${isLogin ? "h-11" : "h-10"} w-full rounded-lg border border-white/10 bg-[#0B1220] px-4 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/10`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-slate-500 transition hover:text-indigo-300"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </label>

              {!isLogin && (
                <label className="block">
                  <span className={`block text-xs font-medium text-slate-300 ${isLogin ? "mb-1.5" : "mb-1"}`}>
                    Confirm password
                  </span>
                  <input
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={update}
                    placeholder="Confirm your password"
                    required
                    className={`${isLogin ? "h-11" : "h-10"} w-full rounded-lg border border-white/10 bg-[#0B1220] px-4 text-sm text-white outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-400/60 focus:ring-2 focus:ring-indigo-500/10`}
                  />
                </label>
              )}

              <button
                className={`group mt-1 flex ${isLogin ? "h-11" : "h-10"} w-full items-center justify-center gap-2 rounded-lg bg-indigo-500 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/30 transition hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60`}
                disabled={loading}
              >
                {loading
                  ? "Please wait..."
                  : isLogin
                    ? "Sign in"
                    : "Create account"}
                {!loading && (
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>
            </form>

            <div className={`h-px bg-white/[0.07] ${isLogin ? "my-5" : "my-4"}`} />

            <p className="text-center text-sm text-slate-400">
              {isLogin
                ? "New to Nexus AI?"
                : "Already have an account?"}{" "}
              <Link
                to={isLogin ? "/register" : "/login"}
                className="font-semibold text-indigo-300 transition hover:text-indigo-200"
              >
                {isLogin ? "Create an account" : "Sign in"}
              </Link>
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
