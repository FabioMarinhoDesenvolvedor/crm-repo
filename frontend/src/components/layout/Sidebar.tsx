import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard, Users, Building2, TrendingUp, Calendar,
  CheckSquare, FileText, LogOut, ChevronRight,
} from "lucide-react";
import { useAuthStore } from "@/store/auth";
import { Avatar } from "@/components/ui/Avatar";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Dashboard" },
  { to: "/contacts", icon: Users, label: "Contatos" },
  { to: "/properties", icon: Building2, label: "Imóveis" },
  { to: "/pipeline", icon: TrendingUp, label: "Pipeline" },
  { to: "/calendar", icon: Calendar, label: "Agenda" },
  { to: "/tasks", icon: CheckSquare, label: "Tarefas" },
  { to: "/documents", icon: FileText, label: "Documentos" },
];

export function Sidebar({ onClose }: { onClose?: () => void }) {
  const { user, logout } = useAuthStore();

  return (
    <div className="flex flex-col h-full bg-ct-surface border-r border-ct-border">
      {/* Logo */}
      <div className="px-6 py-6 border-b border-ct-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gold-gradient flex items-center justify-center">
            <span className="font-display font-800 text-ct-bg text-sm">CT</span>
          </div>
          <div>
            <p className="font-display font-700 text-sm text-ct-text leading-none">Connections Tree</p>
            <p className="text-xs text-ct-text-muted mt-0.5">CRM Imobiliário</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => cn("sidebar-link group", isActive && "active")}
            onClick={onClose}
          >
            <Icon size={18} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-0 group-hover:opacity-50 transition-opacity" />
          </NavLink>
        ))}
      </nav>

      {/* User */}
      {user && (
        <div className="px-3 py-4 border-t border-ct-border">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-ct-elevated transition-colors group">
            <Avatar firstName={user.name.split(" ")[0]} lastName={user.name.split(" ")[1] || "U"} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-ct-text truncate">{user.name}</p>
              <p className="text-xs text-ct-text-muted truncate">{user.email}</p>
            </div>
            <button
              onClick={logout}
              className="p-1.5 rounded-lg text-ct-text-dim hover:text-ct-red hover:bg-ct-red/10 transition-colors opacity-0 group-hover:opacity-100"
              title="Sair"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
