import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-16 px-4 text-center", className)}>
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-ct-elevated border border-ct-border flex items-center justify-center text-ct-text-muted mb-4">
          {icon}
        </div>
      )}
      <h3 className="font-display font-600 text-ct-text mb-1">{title}</h3>
      {description && <p className="text-sm text-ct-text-muted max-w-xs">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
