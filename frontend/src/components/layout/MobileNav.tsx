import { NavLink } from "react-router-dom";
import { LayoutDashboard, Users, Building2, TrendingUp, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { to: "/", icon: LayoutDashboard, label: "Início" },
  { to: "/contacts", icon: Users, label: "Contatos" },
  { to: "/properties", icon: Building2, label: "Imóveis" },
  { to: "/pipeline", icon: TrendingUp, label: "Pipeline" },
  { to: "/calendar", icon: Calendar, label: "Agenda" },
];

export function MobileNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-ct-surface/95 backdrop-blur-xl border-t border-ct-border safe-bottom">
      <div className="flex items-center">
        {navItems.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) =>
              cn(
                "flex-1 flex flex-col items-center gap-1 py-3 px-2 transition-all duration-200",
                isActive ? "text-ct-gold" : "text-ct-text-muted"
              )
            }
          >
            {({ isActive }) => (
              <>
                <div className={cn(
                  "p-1.5 rounded-lg transition-all duration-200",
                  isActive && "bg-ct-gold/10"
                )}>
                  <Icon size={20} />
                </div>
                <span className="text-[10px] font-medium">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
