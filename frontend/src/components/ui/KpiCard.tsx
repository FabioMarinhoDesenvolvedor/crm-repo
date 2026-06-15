import { type ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface KpiCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: number;
  icon?: ReactNode;
  accent?: "gold" | "blue" | "green" | "red" | "amber";
  className?: string;
  index?: number;
}

const accentMap = {
  gold: { bg: "bg-ct-gold/10", text: "text-ct-gold", border: "border-ct-gold/20" },
  blue: { bg: "bg-ct-blue/10", text: "text-ct-blue", border: "border-ct-blue/20" },
  green: { bg: "bg-ct-green/10", text: "text-ct-green", border: "border-ct-green/20" },
  red: { bg: "bg-ct-red/10", text: "text-ct-red", border: "border-ct-red/20" },
  amber: { bg: "bg-ct-amber/10", text: "text-ct-amber", border: "border-ct-amber/20" },
};

export function KpiCard({ title, value, subtitle, trend, icon, accent = "gold", className, index = 0 }: KpiCardProps) {
  const colors = accentMap[accent];

  return (
    <motion.div
      className={cn("ct-card p-5 gradient-border", className)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07, duration: 0.4 }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="ct-label mb-2">{title}</p>
          <p className={cn("font-display font-700 text-2xl tracking-tight", colors.text)}>
            {value}
          </p>
          {subtitle && <p className="text-xs text-ct-text-muted mt-1 truncate">{subtitle}</p>}
          {trend !== undefined && (
            <div className={cn("flex items-center gap-1 mt-2 text-xs font-medium",
              trend >= 0 ? "text-ct-green" : "text-ct-red"
            )}>
              {trend >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              <span>{Math.abs(trend)}% vs mês anterior</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn("p-3 rounded-xl flex-shrink-0", colors.bg, "border", colors.border)}>
            <span className={colors.text}>{icon}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
