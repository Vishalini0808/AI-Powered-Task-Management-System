import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ArrowRight,
  Mail,
  LockKeyhole,
} from "lucide-react";
import useAuth from "../context/useAuth";
import { loginRequest, registerRequest } from "../services/authApi";
import authHero from "../assets/auth-hero.png";

// Shared input styles — height scales with viewport height on desktop
const inputBase =
  "h-10 lg:h-[clamp(2.25rem,4.8vh,2.625rem)] w-full rounded-lg border border-white/10 bg-[#0B1322] text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-indigo-400/70 focus:ring-2 focus:ring-indigo-500/10";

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

  const update = (event) => {
    setForm((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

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
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#080D18] text-white lg:h-[100dvh] lg:min-h-0">

      {/* Background lighting */}
      <div className="pointer-events-none absolute -top-40 left-[-10%] h-[450px] w-[450px] rounded-full bg-indigo-600/10 blur-[130px]" />
      <div className="pointer-events-none absolute bottom-[-180px] right-[-10%] h-[450px] w-[450px] rounded-full bg-violet-600/10 blur-[130px]" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex h-16 w-full max-w-[1440px] shrink-0 items-center justify-between px-6 sm:px-10 lg:h-14 lg:px-14">

        <Link to="/login" className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 shadow-lg shadow-indigo-950/40">
            <CheckCircle2 size={21} />
          </span>

          <span className="text-lg font-bold tracking-tight">
            Nexus <span className="text-indigo-400">AI</span>
          </span>
        </Link>

        <div className="hidden items-center gap-2 text-xs text-slate-400 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          Your workspace, organized
        </div>
      </header>

      {/* Main layout — fills the remaining height on desktop */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 items-center gap-8 px-6 py-6 sm:px-10 lg:min-h-0 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:px-14 lg:py-[clamp(0.75rem,2.5vh,2rem)]">

        {/* LEFT SECTION */}
        <section className="flex min-w-0 flex-col justify-center lg:h-full lg:min-h-0">

          <div className="mb-2 flex shrink-0 items-center gap-3 lg:mb-[clamp(0.25rem,1.2vh,0.75rem)]">
            <span className="h-px w-8 bg-indigo-400" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-indigo-300">
              Welcome to a better workflow
            </span>
          </div>

          <h1 className="shrink-0 text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-[clamp(2.25rem,6vh,3.5rem)]">
            Plan Smarter.
            <br />
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              Achieve More.
            </span>
          </h1>

          <div className="mt-3 h-1 w-24 shrink-0 rounded-full bg-gradient-to-r from-indigo-500 to-violet-500 lg:mt-[clamp(0.5rem,1.5vh,1rem)]" />

          <p className="mt-2 shrink-0 text-sm text-slate-400 sm:text-base lg:mt-[clamp(0.25rem,1.2vh,0.75rem)]">
            Organize. Focus. Achieve.
          </p>

          {/* Hero image — shrinks to whatever height is left */}
          <div className="mt-2 flex w-full items-center justify-center lg:min-h-0 lg:flex-1">
            <img
              src={authHero}
              alt="Woman working on her tasks using a laptop"
              className="h-auto w-full max-w-[680px] object-contain lg:h-full lg:max-h-[480px] lg:w-auto lg:max-w-full"
            />
          </div>

        </section>

        {/* RIGHT SECTION */}
        <section className="flex w-full items-center justify-center lg:h-full lg:min-h-0 lg:justify-end">

          <div
            className={`w-full max-w-[420px] rounded-2xl border border-white/10 bg-[#111B2D]/95 shadow-[0_20px_70px_rgba(0,0,0,0.4)] backdrop-blur-xl lg:max-h-full lg:overflow-y-auto ${
              isLogin
                ? "p-6 sm:p-7 lg:p-[clamp(1.25rem,3.2vh,1.75rem)]"
                : "p-5 sm:p-6 lg:p-[clamp(1rem,2.6vh,1.5rem)]"
            }`}
          >

            {/* Card heading */}
            <div className={isLogin ? "mb-5 lg:mb-[clamp(0.75rem,2.2vh,1.25rem)]" : "mb-4 lg:mb-[clamp(0.5rem,1.8vh,1rem)]"}>

              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-950/40 lg:mb-[clamp(0.5rem,1.4vh,0.75rem)] lg:h-[clamp(2.25rem,4.5vh,2.5rem)] lg:w-[clamp(2.25rem,4.5vh,2.5rem)]">
                {isLogin ? <CheckCircle2 size={20} /> : <ArrowRight size={20} />}
              </div>

              <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.22em] text-indigo-400">
                {isLogin ? "Welcome back" : "Get started"}
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-white lg:text-[clamp(1.25rem,3vh,1.5rem)]">
                {isLogin ? "Sign in to Nexus AI" : "Create your account"}
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                {isLogin
                  ? "Pick up where you left off."
                  : "Create your workspace and start planning smarter."}
              </p>

            </div>

            {/* Error */}
            {error && (
              <div className="mb-3 rounded-lg border border-red-400/20 bg-red-400/[0.07] px-3 py-2 text-sm text-red-300">
                {error}
              </div>
            )}

            {/* Form */}
            <form
              onSubmit={submit}
              noValidate
              className={
                isLogin
                  ? "space-y-3.5 lg:space-y-[clamp(0.625rem,1.8vh,0.875rem)]"
                  : "space-y-2.5 lg:space-y-[clamp(0.375rem,1.2vh,0.625rem)]"
              }
            >

              {!isLogin && (
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-300">
                    Full name
                  </span>

                  <input
                    name="name"
                    value={form.name}
                    onChange={update}
                    placeholder="Enter your name"
                    required
                    className={`${inputBase} px-3.5`}
                  />
                </label>
              )}

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300">
                  Email address
                </span>

                <div className="relative">
                  <Mail
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={update}
                    placeholder="you@example.com"
                    required
                    className={`${inputBase} pl-10 pr-3.5`}
                  />
                </div>
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-medium text-slate-300">
                  Password
                </span>

                <div className="relative">
                  <LockKeyhole
                    size={17}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
                  />

                  <input
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    onChange={update}
                    placeholder="Enter your password"
                    required
                    className={`${inputBase} pl-10 pr-11`}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-slate-500 transition hover:text-indigo-300"
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </label>

              {!isLogin && (
                <label className="block">
                  <span className="mb-1 block text-xs font-medium text-slate-300">
                    Confirm password
                  </span>

                  <input
                    name="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={form.confirmPassword}
                    onChange={update}
                    placeholder="Confirm your password"
                    required
                    className={`${inputBase} px-3.5`}
                  />
                </label>
              )}

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="group !mt-4 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 px-5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/40 transition hover:from-indigo-500 hover:to-violet-500 disabled:cursor-not-allowed disabled:opacity-60 lg:h-[clamp(2.25rem,4.8vh,2.625rem)]"
              >
                {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}

                {!loading && (
                  <ArrowRight
                    size={17}
                    className="transition-transform group-hover:translate-x-1"
                  />
                )}
              </button>

            </form>

            {/* Footer */}
            <div className="my-4 h-px bg-white/[0.08] lg:my-[clamp(0.625rem,2vh,1rem)]" />

            <p className="text-center text-xs text-slate-400 sm:text-sm">
              {isLogin ? "New to Nexus AI?" : "Already have an account?"}{" "}
              <Link
                to={isLogin ? "/register" : "/login"}
                className="font-semibold text-indigo-400 transition hover:text-indigo-300"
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