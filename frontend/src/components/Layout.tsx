import { Link, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Chatbot from "./Chatbot";

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-surface-950/80 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 md:px-8">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-sm font-bold text-white shadow-glow">
              ₹
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-white">WealthPilot</span>
          </Link>

          <nav className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/5 p-1 md:flex">
            <NavLink
              to="/dashboard"
              className={({ isActive }) => `nav-pill ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
            >
              Insights
            </NavLink>
            <NavLink
              to="/portfolio"
              className={({ isActive }) => `nav-pill ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
            >
              Portfolio
            </NavLink>
            <NavLink
              to="/community"
              className={({ isActive }) => `nav-pill ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
            >
              Community
            </NavLink>
            <NavLink
              to="/sandbox"
              className={({ isActive }) => `nav-pill ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
            >
              What-If Sandbox
            </NavLink>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-slate-500 md:inline">{user?.full_name}</span>
            <button type="button" onClick={logout} className="btn-ghost border border-white/10">
              Logout
            </button>
          </div>
        </div>
        <nav className="flex gap-2 border-t border-white/5 px-4 py-2 md:hidden">
          <NavLink
            to="/dashboard"
            className={({ isActive }) => `nav-pill flex-1 text-center ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
          >
            Insights
          </NavLink>
          <NavLink
            to="/portfolio"
            className={({ isActive }) => `nav-pill flex-1 text-center ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
          >
            Portfolio
          </NavLink>
          <NavLink
            to="/community"
            className={({ isActive }) => `nav-pill flex-1 text-center ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
          >
            Community
          </NavLink>
          <NavLink
            to="/sandbox"
            className={({ isActive }) => `nav-pill flex-1 text-center ${isActive ? "nav-pill-active" : "nav-pill-inactive"}`}
          >
            Sandbox
          </NavLink>
        </nav>
      </header>
      <Outlet />
      {user && <Chatbot />}
    </div>
  );
}
