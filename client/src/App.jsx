import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./context/AuthProvider";
import useAuth from "./context/useAuth";
import AppLayout from "./components/layout/AppLayout";
import AuthPage from "./pages/AuthPages";
import Dashboard from "./pages/Dashboard";
import MyTasks from "./pages/MyTasks";
import { AITaskGenerator, AIDailyPlanner, AIAssistant } from "./pages/AIPages";
import Profile from "./pages/Profile";

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading"><span className="spinner" />Loading TaskFlow AI...</div>;
  return user ? children : <Navigate to="/login" replace />;
}

function PublicOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="app-loading"><span className="spinner" />Loading TaskFlow AI...</div>;
  return user ? <Navigate to="/dashboard" replace /> : children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<PublicOnly><AuthPage mode="login" /></PublicOnly>} />
          <Route path="/register" element={<PublicOnly><AuthPage mode="register" /></PublicOnly>} />
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/tasks" element={<MyTasks />} />
            <Route path="/ai/tasks" element={<AITaskGenerator />} />
            <Route path="/ai/planner" element={<AIDailyPlanner />} />
            <Route path="/ai/nova" element={<AIAssistant />} />
            <Route path="/profile" element={<Profile />} />
          </Route>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
