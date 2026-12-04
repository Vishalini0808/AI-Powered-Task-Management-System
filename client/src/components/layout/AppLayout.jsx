import { useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard, CheckSquare2, Sparkles, CalendarDays, Bot,
  Settings, ChevronLeft, ChevronRight, Menu, LogOut,
} from "lucide-react";
import useAuth from "../../context/useAuth";
import NotificationBell from "./NotificationBell";

const navigation = [
  { section: "WORKSPACE", items: [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/tasks", label: "My Tasks", icon: CheckSquare2 }
  ]},
  { section: "AI WORKSPACE", items: [
    { to: "/ai/tasks", label: "AI Task Generator", icon: Sparkles },
    { to: "/ai/planner", label: "AI Daily Planner", icon: CalendarDays },
    { to: "/ai/nova", label: "NOVA – AI Assistant", icon: Bot }
  ]},
  { section: "ACCOUNT", items: [
    { to: "/profile", label: "Profile & Settings", icon: Settings }
  ]}
];

const titles = {
  "/dashboard": "Dashboard",
  "/tasks": "My Tasks",
  "/ai/tasks": "AI Task Generator",
  "/ai/planner": "AI Daily Planner",
  "/ai/nova": "NOVA – Your AI Task Assistant",
  "/profile": "Profile & Settings"
};

export default function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const dropdownRef = useRef(null);

  useEffect(() => {
    const close = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  // Close the logout modal with Escape
  useEffect(() => {
    if (!confirmLogout) return;
    const onKey = (e) => { if (e.key === "Escape") setConfirmLogout(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmLogout]);

  // Open the confirmation instead of logging out straight away
  const askLogout = () => {
    setProfileOpen(false);
    setMobileOpen(false);
    setConfirmLogout(true);
  };

  const handleLogout = () => {
    setConfirmLogout(false);
    logout();
    navigate("/login", { replace: true });
  };

  const initials = user?.name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
      {mobileOpen && <button className="mobile-overlay" aria-label="Close menu" onClick={() => setMobileOpen(false)} />}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><CheckSquare2 size={20} /></div>
          <span>NEXUS <b>AI</b></span>
        </div>
        <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
        <nav>
          {navigation.map((group) => (
            <div className="nav-group" key={group.section}>
              <div className="nav-label">{group.section}</div>
              {group.items.map(({ to, label, icon: Icon }) => (
                <NavLink key={to} to={to} onClick={() => setMobileOpen(false)} className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}>
                  <Icon size={19} />
                  <span>{label}</span>
                </NavLink>
              ))}
            </div>
          ))}
        </nav>
        <button className="sidebar-logout" onClick={askLogout}>
          <LogOut size={18} /><span>Logout</span>
        </button>
      </aside>

      <div className="main-shell">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
          <div>
            <h1>{titles[location.pathname] || "Nexus AI"}</h1>
            <p>Welcome back, {user?.name?.split(" ")[0] || "there"}</p>
          </div>

          <div className="topbar-actions">
            <NotificationBell />
            <div className="profile-menu" ref={dropdownRef}>
              <button className="profile-trigger" onClick={() => setProfileOpen(!profileOpen)}>
                <span className="avatar">{initials}</span>
                <span className="profile-name">{user?.name}</span>
              </button>
              {profileOpen && (
                <div className="dropdown">
                  <button onClick={() => { setProfileOpen(false); navigate("/profile"); }}><Settings size={16} /> Profile & Settings</button>
                  <button onClick={askLogout}><LogOut size={16} /> Logout</button>
                </div>
              )}
            </div>
          </div>
        </header>
        <main className="page-content"><Outlet /></main>
      </div>

      {confirmLogout && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && setConfirmLogout(false)}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            className="w-full max-w-[400px] rounded-2xl border border-white/10 bg-[#111B2D] p-6 text-center shadow-[0_20px_70px_rgba(0,0,0,0.45)]"
          >
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
              <LogOut size={22} />
            </div>

            <h3 id="logout-title" className="text-lg font-semibold text-white">
              Log out?
            </h3>

            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              You'll need to sign in again to access your workspace.
            </p>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmLogout(false)}
                className="h-10 flex-1 rounded-lg border border-white/10 bg-white/5 text-sm font-semibold text-slate-200 transition hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleLogout}
                autoFocus
                className="h-10 flex-1 rounded-lg bg-gradient-to-r from-indigo-600 to-violet-600 text-sm font-semibold text-white transition hover:from-indigo-500 hover:to-violet-500"
              >
                Log out
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
