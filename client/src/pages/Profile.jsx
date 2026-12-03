import { useNavigate } from "react-router-dom";
import { Camera, LogOut, UserRound, Mail } from "lucide-react";
import useAuth from "../context/useAuth";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user?.name?.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="profile-page">
      <div className="page-heading"><div><h2>Profile & Settings</h2><p>Manage your account information.</p></div></div>
      <section className="profile-card panel">
        <div className="profile-cover" />
        <div className="profile-body">
          <div className="large-avatar"><span>{initials}</span><button title="Profile photo upload coming soon"><Camera size={15} /></button></div>
          <div className="profile-details">
            <h3>{user?.name}</h3><p>TaskFlow AI Member</p>
            <div className="detail-grid">
              <div><UserRound size={18} /><span><small>Full name</small><strong>{user?.name}</strong></span></div>
              <div><Mail size={18} /><span><small>Email address</small><strong>{user?.email}</strong></span></div>
            </div>
          </div>
        </div>
      </section>
      <section className="account-settings panel">
        <div><h3>Account</h3><p>Session and account controls</p></div>
        <button className="danger-button" onClick={handleLogout}><LogOut size={17} />Logout</button>
      </section>
    </div>
  );
}
