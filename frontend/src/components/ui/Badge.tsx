import { cn } from "@/lib/utils";

type BadgeVariant = "gold" | "blue" | "green" | "red" | "amber" | "muted";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const variants: Record<BadgeVariant, string> = {
  gold: "bg-ct-gold/15 text-ct-gold border border-ct-gold/20",
  blue: "bg-ct-blue/15 text-ct-blue border border-ct-blue/20",
  green: "bg-ct-green/15 text-ct-green border border-ct-green/20",
  red: "bg-ct-red/15 text-ct-red border border-ct-red/20",
  amber: "bg-ct-amber/15 text-ct-amber border border-ct-amber/20",
  muted: "bg-ct-elevated text-ct-text-muted border border-ct-border",
};

export function Badge({ children, variant = "muted", className, dot }: BadgeProps) {
  return (
    <span className={cn("ct-badge", variants[variant], className)}>
      {dot && (
        <span className={cn("w-1.5 h-1.5 rounded-full", {
          "bg-ct-gold": variant === "gold",
          "bg-ct-blue": variant === "blue",
          "bg-ct-green": variant === "green",
          "bg-ct-red": variant === "red",
          "bg-ct-amber": variant === "amber",
          "bg-ct-text-muted": variant === "muted",
        })} />
      )}
      {children}
    </span>
  );
}

export function ContactStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    new: { label: "Novo", variant: "blue" },
    contacted: { label: "Contatado", variant: "muted" },
    qualified: { label: "Qualificado", variant: "gold" },
    negotiating: { label: "Negociando", variant: "amber" },
    converted: { label: "Convertido", variant: "green" },
    lost: { label: "Perdido", variant: "red" },
  };
  const item = map[status] || { label: status, variant: "muted" as BadgeVariant };
  return <Badge variant={item.variant} dot>{item.label}</Badge>;
}

export function DealStageBadge({ stage }: { stage: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    prospecting: { label: "Prospecção", variant: "muted" },
    qualification: { label: "Qualificação", variant: "blue" },
    proposal: { label: "Proposta", variant: "gold" },
    negotiation: { label: "Negociação", variant: "amber" },
    closing: { label: "Fechamento", variant: "amber" },
    won: { label: "Ganho", variant: "green" },
    lost: { label: "Perdido", variant: "red" },
  };
  const item = map[stage] || { label: stage, variant: "muted" as BadgeVariant };
  return <Badge variant={item.variant} dot>{item.label}</Badge>;
}

export function PropertyStatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    available: { label: "Disponível", variant: "green" },
    reserved: { label: "Reservado", variant: "amber" },
    sold: { label: "Vendido", variant: "blue" },
    rented: { label: "Alugado", variant: "blue" },
    inactive: { label: "Inativo", variant: "muted" },
  };
  const item = map[status] || { label: status, variant: "muted" as BadgeVariant };
  return <Badge variant={item.variant} dot>{item.label}</Badge>;
}

export function PriorityBadge({ priority }: { priority: string }) {
  const map: Record<string, { label: string; variant: BadgeVariant }> = {
    low: { label: "Baixa", variant: "muted" },
    medium: { label: "Média", variant: "blue" },
    high: { label: "Alta", variant: "amber" },
    urgent: { label: "Urgente", variant: "red" },
  };
  const item = map[priority] || { label: priority, variant: "muted" as BadgeVariant };
  return <Badge variant={item.variant}>{item.label}</Badge>;
}
