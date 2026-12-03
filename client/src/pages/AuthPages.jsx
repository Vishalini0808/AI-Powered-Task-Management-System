import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { CheckCircle2, Sparkles, Eye, EyeOff } from "lucide-react";
import useAuth from "../context/useAuth";
import { loginRequest, registerRequest } from "../services/authApi";

export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { user, saveSession } = useAuth();
  const navigate = useNavigate();

  if (user) return <Navigate to="/dashboard" replace />;

  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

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
      setError(err.response?.data?.message || "Unable to continue. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-visual">
        <div className="auth-brand"><span><CheckCircle2 size={21} /></span> TaskFlow <b>AI</b></div>
        <div className="visual-content">
          <div className="orb orb-one" /><div className="orb orb-two" />
          <div className="visual-card main-card">
            <div className="visual-card-head"><span>Today's focus</span><Sparkles size={18} /></div>
            <div className="visual-task done"><i />Finish project proposal</div>
            <div className="visual-task active"><i />Review design system</div>
            <div className="visual-task"><i />Plan team sync</div>
            <div className="progress-track"><span /></div>
          </div>
          <div className="visual-card floating-card"><b>68%</b><span>Weekly progress</span></div>
        </div>
        <div className="auth-tagline">
          <h2>Plan Smarter.<br />Work Better.<br />Achieve More.</h2>
          <p>Turn daily goals into clear, achievable progress.</p>
        </div>
      </section>
      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="mobile-auth-brand"><CheckCircle2 size={20} /> TaskFlow <b>AI</b></div>
          <h1>{isLogin ? "Welcome back" : "Create your account"}</h1>
          <p className="auth-subtitle">{isLogin ? "Sign in to continue your productive journey." : "Start planning smarter with TaskFlow AI."}</p>
          {error && <div className="alert error">{error}</div>}
          <form onSubmit={submit} noValidate>
            {!isLogin && (
              <label>Full name
                <input name="name" value={form.name} onChange={update} placeholder="Enter your name" required />
              </label>
            )}
            <label>Email address
              <input name="email" type="email" value={form.email} onChange={update} placeholder="you@example.com" required />
            </label>
            <label>Password
              <div className="password-field">
                <input name="password" type={showPassword ? "text" : "password"} value={form.password} onChange={update} placeholder="Enter your password" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button>
              </div>
            </label>
            {!isLogin && (
              <label>Confirm password
                <input name="confirmPassword" type={showPassword ? "text" : "password"} value={form.confirmPassword} onChange={update} placeholder="Confirm your password" required />
              </label>
            )}
            <button className="primary-button auth-submit" disabled={loading}>
              {loading ? "Please wait..." : isLogin ? "Sign in" : "Create account"}
            </button>
          </form>
          <p className="auth-switch">
            {isLogin ? "Don't have an account?" : "Already have an account?"}{" "}
            <Link to={isLogin ? "/register" : "/login"}>{isLogin ? "Create account" : "Sign in"}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
